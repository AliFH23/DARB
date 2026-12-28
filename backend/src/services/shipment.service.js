import { query, withTransaction } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { buildUpdateSet } from '../utils/sql.js';
import { deleteUploadedFile } from '../utils/files.js';
import { getOffset, splitTotal, buildMeta } from '../utils/pagination.js';
import { createFilterBuilder } from '../utils/filters.js';
import { assertTransition } from '../utils/shipmentStatus.js';
import { generateOtp, MAX_OTP_ATTEMPTS } from '../utils/otp.js';
import * as events from './event.service.js';

const COLUMNS = {
  title: 'title',
  description: 'description',
  cargoWeightKg: 'cargo_weight_kg',
  originCity: 'origin_city',
  destinationCity: 'destination_city',
  pickupDate: 'pickup_date',
  budget: 'budget',
  categoryId: 'category_id',
  imageUrl: 'image_url',
};

const changedFields = (payload) =>
  Object.keys(payload).filter((key) => payload[key] !== undefined && COLUMNS[key]);

const selectShipments = (extraColumns = '') => `
  SELECT s.id, s.title, s.description, s.cargo_weight_kg, s.origin_city, s.destination_city,
         s.pickup_date, s.budget, s.agreed_price, s.image_url, s.status, s.delivery_otp,
         s.commission_rate, s.platform_fee, s.carrier_payout, s.trip_id,
         s.accepted_at, s.delivered_at, s.created_at, s.updated_at,
         s.shipper_id, shipper.full_name AS shipper_name, shipper.phone AS shipper_phone,
         s.carrier_id, carrier.full_name AS carrier_name, carrier.phone AS carrier_phone,
         s.category_id, c.name AS category_name,
         s.truck_id, t.plate_number AS truck_plate,
         (SELECT COUNT(*)::int FROM bids b WHERE b.shipment_id = s.id) AS bids_count,
         COUNT(*) OVER()::int AS total_count
         ${extraColumns}
  FROM shipments s
  JOIN users shipper ON shipper.id = s.shipper_id
  LEFT JOIN users carrier ON carrier.id = s.carrier_id
  LEFT JOIN truck_categories c ON c.id = s.category_id
  LEFT JOIN trucks t ON t.id = s.truck_id`;

const present = (row, viewer) => {
  const { delivery_otp: deliveryOtp, ...shipment } = row;
  const isOwner = row.shipper_id === viewer.id;
  const isCarrier = row.carrier_id === viewer.id;
  const isAdmin = viewer.role === 'admin';

  if (!isOwner && !isCarrier && !isAdmin) {
    delete shipment.shipper_phone;
    delete shipment.carrier_phone;
    delete shipment.commission_rate;
    delete shipment.platform_fee;
    delete shipment.carrier_payout;
  }

  if (isOwner) {
    shipment.delivery_otp = deliveryOtp;
  }

  return shipment;
};

const presentList = (rows, viewer, page, limit) => {
  const { items, total } = splitTotal(rows);
  return {
    items: items.map((row) => present(row, viewer)),
    meta: buildMeta({ page, limit, total }),
  };
};

const getRawShipment = async (id, client = { query }, forUpdate = false) => {
  const { rows } = await client.query(
    `SELECT id, shipper_id, carrier_id, status, delivery_otp, otp_failed_attempts, image_url
     FROM shipments WHERE id = $1 ${forUpdate ? 'FOR UPDATE' : ''}`,
    [id],
  );

  if (!rows[0]) {
    throw ApiError.notFound('Shipment not found');
  }

  return rows[0];
};

export const getById = async (id, viewer) => {
  const { rows } = await query(`${selectShipments()} WHERE s.id = $1`, [id]);
  const row = rows[0];

  if (!row) {
    throw ApiError.notFound('Shipment not found');
  }

  const canView =
    viewer.role === 'admin' ||
    row.status === 'pending' ||
    row.shipper_id === viewer.id ||
    row.carrier_id === viewer.id;

  if (!canView) {
    throw ApiError.forbidden('You do not have access to this shipment');
  }

  delete row.total_count;
  return present(row, viewer);
};

export const listOpen = async (viewer, { page, limit, search, origin, destination, categoryId }) => {
  const filters = createFilterBuilder([viewer.id]);
  filters.addRaw(`s.status = 'pending'`);
  filters.addRaw('s.shipper_id <> $1');
  filters.add('s.title ILIKE ?', search ? `%${search}%` : '');
  filters.add('s.origin_city = ?', origin);
  filters.add('s.destination_city = ?', destination);
  filters.add('s.category_id = ?', categoryId);

  const myBidColumn = `, (SELECT b.id FROM bids b WHERE b.shipment_id = s.id AND b.carrier_id = $1) AS my_bid_id`;
  const limitParam = filters.nextParam(limit);
  const offsetParam = filters.nextParam(getOffset(page, limit));

  const { rows } = await query(
    `${selectShipments(myBidColumn)} ${filters.where()}
     ORDER BY s.pickup_date ASC, s.created_at DESC
     LIMIT ${limitParam} OFFSET ${offsetParam}`,
    filters.params,
  );

  return presentList(rows, viewer, page, limit);
};

const listByRole = async (column, viewer, { page, limit, search, status }) => {
  const filters = createFilterBuilder([viewer.id]);
  filters.addRaw(`s.${column} = $1`);
  filters.add('s.status = ?', status);
  filters.add('s.title ILIKE ?', search ? `%${search}%` : '');

  const limitParam = filters.nextParam(limit);
  const offsetParam = filters.nextParam(getOffset(page, limit));

  const { rows } = await query(
    `${selectShipments()} ${filters.where()}
     ORDER BY s.created_at DESC
     LIMIT ${limitParam} OFFSET ${offsetParam}`,
    filters.params,
  );

  return presentList(rows, viewer, page, limit);
};

export const listMine = (viewer, options) => listByRole('shipper_id', viewer, options);

export const listAssigned = (viewer, options) => listByRole('carrier_id', viewer, options);

export const create = async (viewer, data, imageUrl, actorId = viewer.id) => {
  const id = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO shipments (
         shipper_id, category_id, title, description, cargo_weight_kg,
         origin_city, destination_city, pickup_date, budget, image_url
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id`,
      [
        viewer.id,
        data.categoryId ?? null,
        data.title,
        data.description || null,
        data.cargoWeightKg,
        data.originCity,
        data.destinationCity,
        data.pickupDate,
        data.budget ?? null,
        imageUrl ?? null,
      ],
    );

    await events.record(client, { shipmentId: rows[0].id, actorId, type: 'created' });
    return rows[0].id;
  });

  return getById(id, viewer);
};

export const update = async (id, viewer, data, imageUrl) => {
  const previousImage = await withTransaction(async (client) => {
    const existing = await getRawShipment(id, client, true);

    if (existing.shipper_id !== viewer.id) {
      throw ApiError.forbidden('You can only edit your own shipments');
    }

    if (existing.status !== 'pending') {
      throw ApiError.conflict('Only pending shipments can be edited');
    }

    const payload = { ...data, imageUrl };
    const { set, values } = buildUpdateSet(payload, COLUMNS);

    if (set) {
      await client.query(`UPDATE shipments SET ${set} WHERE id = $${values.length + 1}`, [
        ...values,
        id,
      ]);
      await events.record(client, {
        shipmentId: id,
        actorId: viewer.id,
        type: 'updated',
        metadata: { fields: changedFields(payload) },
      });
    }

    return existing.image_url;
  });

  if (imageUrl && previousImage) {
    await deleteUploadedFile(previousImage);
  }

  return getById(id, viewer);
};

export const cancel = async (id, viewer) => {
  await withTransaction(async (client) => {
    const shipment = await getRawShipment(id, client, true);

    if (shipment.shipper_id !== viewer.id) {
      throw ApiError.forbidden('Only the shipment owner can cancel it');
    }

    assertTransition(shipment.status, 'cancelled');

    await client.query(
      `UPDATE shipments SET status = 'cancelled', delivery_otp = NULL WHERE id = $1`,
      [id],
    );
    await client.query(
      `UPDATE bids SET status = 'rejected' WHERE shipment_id = $1 AND status = 'pending'`,
      [id],
    );
    await events.record(client, { shipmentId: id, actorId: viewer.id, type: 'cancelled' });
  });

  return getById(id, viewer);
};

export const startTransit = async (id, viewer) => {
  await withTransaction(async (client) => {
    const shipment = await getRawShipment(id, client, true);

    if (shipment.carrier_id !== viewer.id) {
      throw ApiError.forbidden('Only the assigned carrier can start this shipment');
    }

    assertTransition(shipment.status, 'in_transit');

    await client.query(`UPDATE shipments SET status = 'in_transit' WHERE id = $1`, [id]);
    await events.record(client, { shipmentId: id, actorId: viewer.id, type: 'transit_started' });
  });

  return getById(id, viewer);
};

export const regenerateOtp = async (id, viewer) => {
  await withTransaction(async (client) => {
    const shipment = await getRawShipment(id, client, true);

    if (shipment.shipper_id !== viewer.id) {
      throw ApiError.forbidden('Only the shipment owner can regenerate the OTP');
    }

    if (!['accepted', 'in_transit'].includes(shipment.status)) {
      throw ApiError.conflict('OTP can only be regenerated for active shipments');
    }

    await client.query(
      'UPDATE shipments SET delivery_otp = $1, otp_failed_attempts = 0 WHERE id = $2',
      [generateOtp(), id],
    );
    await events.record(client, { shipmentId: id, actorId: viewer.id, type: 'otp_regenerated' });
  });

  return getById(id, viewer);
};

export const verifyDelivery = async (id, viewer, otp) => {
  const result = await withTransaction(async (client) => {
    const shipment = await getRawShipment(id, client, true);

    if (shipment.carrier_id !== viewer.id) {
      throw ApiError.forbidden('Only the assigned carrier can confirm delivery');
    }

    assertTransition(shipment.status, 'delivered');

    if (shipment.otp_failed_attempts >= MAX_OTP_ATTEMPTS) {
      throw ApiError.tooManyRequests(
        'Too many failed attempts. Ask the shipper to generate a new OTP.',
      );
    }

    if (otp !== shipment.delivery_otp) {
      const attempt = shipment.otp_failed_attempts + 1;

      await client.query('UPDATE shipments SET otp_failed_attempts = $1 WHERE id = $2', [
        attempt,
        id,
      ]);
      await events.record(client, {
        shipmentId: id,
        actorId: viewer.id,
        type: 'delivery_attempt_failed',
        metadata: { attempt },
      });

      return { remaining: MAX_OTP_ATTEMPTS - attempt };
    }

    await client.query(
      `UPDATE shipments
       SET status = 'delivered', delivery_otp = NULL, otp_failed_attempts = 0, delivered_at = NOW()
       WHERE id = $1`,
      [id],
    );
    await events.record(client, { shipmentId: id, actorId: viewer.id, type: 'delivered' });

    return null;
  });

  if (result) {
    throw ApiError.badRequest(`Invalid OTP. ${result.remaining} attempt(s) remaining.`);
  }

  return getById(id, viewer);
};

const ADMIN_COLUMNS = {
  ...COLUMNS,
  status: 'status',
  deliveryOtp: 'delivery_otp',
  deliveredAt: 'delivered_at',
};

export const adminList = async (viewer, { page, limit, search, status, origin, destination }) => {
  const filters = createFilterBuilder();
  filters.add(
    '(s.title ILIKE ? OR shipper.full_name ILIKE ?)',
    search ? `%${search}%` : '',
  );
  filters.add('s.status = ?', status);
  filters.add('s.origin_city = ?', origin);
  filters.add('s.destination_city = ?', destination);

  const limitParam = filters.nextParam(limit);
  const offsetParam = filters.nextParam(getOffset(page, limit));

  const { rows } = await query(
    `${selectShipments()} ${filters.where()}
     ORDER BY s.created_at DESC
     LIMIT ${limitParam} OFFSET ${offsetParam}`,
    filters.params,
  );

  return presentList(rows, viewer, page, limit);
};

export const adminCreate = async (viewer, { shipperId, ...data }, imageUrl) => {
  const created = await create({ id: shipperId, role: 'user' }, data, imageUrl, viewer.id);
  return getById(created.id, viewer);
};

export const adminUpdate = async (id, viewer, { status, ...details }, imageUrl) => {
  const previousImage = await withTransaction(async (client) => {
    const shipment = await getRawShipment(id, client, true);
    const payload = { ...details, imageUrl };

    if (status && status !== shipment.status) {
      assertTransition(shipment.status, status);
      payload.status = status;

      if (['cancelled', 'delivered'].includes(status)) {
        payload.deliveryOtp = null;
      }

      if (status === 'delivered') {
        payload.deliveredAt = new Date();
      }
    }

    const { set, values } = buildUpdateSet(payload, ADMIN_COLUMNS);

    if (set) {
      await client.query(`UPDATE shipments SET ${set} WHERE id = $${values.length + 1}`, [
        ...values,
        id,
      ]);
    }

    if (payload.status === 'cancelled') {
      await client.query(
        `UPDATE bids SET status = 'rejected' WHERE shipment_id = $1 AND status = 'pending'`,
        [id],
      );
    }

    if (payload.status) {
      await events.record(client, {
        shipmentId: id,
        actorId: viewer.id,
        type: 'admin_status_changed',
        metadata: { from: shipment.status, to: payload.status },
      });
    } else if (set) {
      await events.record(client, {
        shipmentId: id,
        actorId: viewer.id,
        type: 'updated',
        metadata: { fields: changedFields(payload), byAdmin: true },
      });
    }

    return shipment.image_url;
  });

  if (imageUrl && previousImage) {
    await deleteUploadedFile(previousImage);
  }

  return getById(id, viewer);
};

export const adminRemove = async (id) => {
  const shipment = await getRawShipment(id);
  await query('DELETE FROM shipments WHERE id = $1', [id]);
  await deleteUploadedFile(shipment.image_url);
};