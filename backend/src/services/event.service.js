import { query } from '../config/db.js';
import ApiError from '../utils/ApiError.js';
import { TRIP_MATCH_CONDITIONS } from '../utils/tripMatching.js';


const BID_EVENTS = ['bid_placed', 'bid_withdrawn'];

const DIRECT_RECIPIENTS = {
  bid_placed: (shipment) => [shipment.shipper_id],
  bid_withdrawn: (shipment) => [shipment.shipper_id],
  transit_started: (shipment) => [shipment.shipper_id],
  delivery_attempt_failed: (shipment) => [shipment.shipper_id],
  delivered: (shipment) => [shipment.shipper_id],
  otp_regenerated: (shipment) => [shipment.carrier_id],
  cancelled: (shipment) => [shipment.carrier_id],
  admin_status_changed: (shipment) => [shipment.shipper_id, shipment.carrier_id],
  bid_accepted: (shipment, metadata) => [metadata.carrierId],
    rated: (shipment, metadata) => [metadata.rateeId],
};

const insertNotifications = (client, userIds, { type, shipmentId, eventId, metadata = {} }) =>
  client.query(
    `INSERT INTO notifications (user_id, type, shipment_id, event_id, metadata)
     SELECT unnest($1::int[]), $2::varchar, $3::int, $4::bigint, $5::jsonb`,
    [userIds, type, shipmentId, eventId, metadata],
  );




const notifyOtherBidders = (client, { type, shipmentId, eventId, excludeIds }) =>
  client.query(
    `INSERT INTO notifications (user_id, type, shipment_id, event_id)
     SELECT DISTINCT carrier_id, $1::varchar, $2::int, $3::bigint
     FROM bids
     WHERE shipment_id = $2::int AND carrier_id <> ALL($4::int[])`,
    [type, shipmentId, eventId, excludeIds.filter(Boolean)],
  );

const notifyMatchingCarriers = (client, { shipmentId, eventId }) =>
  client.query(
    `INSERT INTO notifications (user_id, type, shipment_id, event_id, metadata)
     SELECT DISTINCT ON (t.carrier_id)
            t.carrier_id, 'trip_match', s.id, $2::bigint, jsonb_build_object('tripId', t.id)
     FROM shipments s
     JOIN trips t ON TRUE
     JOIN trucks tr ON tr.id = t.truck_id
     WHERE s.id = $1::int AND ${TRIP_MATCH_CONDITIONS}
     ORDER BY t.carrier_id, t.departure_date`,
    [shipmentId, eventId],
  );
  
const notifyParties = async (client, { eventId, shipmentId, actorId, type, metadata }) => {
    if (type === 'created') {
    await notifyMatchingCarriers(client, { shipmentId, eventId });
    return;
  }
  const getRecipients = DIRECT_RECIPIENTS[type];

  if (!getRecipients) {
    return;
  }

  const { rows } = await client.query(
    'SELECT shipper_id, carrier_id FROM shipments WHERE id = $1',
    [shipmentId],
  );
  const shipment = rows[0];

  const recipients = [...new Set(getRecipients(shipment, metadata))].filter(
    (userId) => userId && userId !== actorId,
  );

  if (recipients.length) {
    await insertNotifications(client, recipients, { type, shipmentId, eventId, metadata });
  }

  if (type === 'bid_accepted') {
    await notifyOtherBidders(client, {
      type: 'bid_rejected',
      shipmentId,
      eventId,
      excludeIds: [metadata.carrierId, actorId],
    });
  }

  if (type === 'cancelled') {
    await notifyOtherBidders(client, {
      type: 'cancelled',
      shipmentId,
      eventId,
      excludeIds: [shipment.carrier_id, actorId],
    });
  }
};

export const record = async (client, { shipmentId, actorId, type, metadata = {} }) => {
  const { rows } = await client.query(
    `INSERT INTO shipment_events (shipment_id, actor_id, type, metadata)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [shipmentId, actorId ?? null, type, metadata],
  );

  await notifyParties(client, { eventId: rows[0].id, shipmentId, actorId, type, metadata });
};

export const listForShipment = async (shipmentId, viewer) => {
  const { rows: shipments } = await query(
    'SELECT shipper_id, carrier_id FROM shipments WHERE id = $1',
    [shipmentId],
  );
  const shipment = shipments[0];

  if (!shipment) {
    throw ApiError.notFound('Shipment not found');
  }

  const isOwner = shipment.shipper_id === viewer.id;
  const isCarrier = shipment.carrier_id === viewer.id;
  const isAdmin = viewer.role === 'admin';

  if (!isOwner && !isCarrier && !isAdmin) {
    throw ApiError.forbidden('Only the shipment parties can view its timeline');
  }

  const { rows } = await query(
    `SELECT e.id, e.type, e.metadata, e.created_at, e.actor_id, u.full_name AS actor_name
     FROM shipment_events e
     LEFT JOIN users u ON u.id = e.actor_id
     WHERE e.shipment_id = $1
     ORDER BY e.created_at ASC, e.id ASC`,
    [shipmentId],
  );

  if (isOwner || isAdmin) {
    return rows;
  }

  return rows.filter((event) => !BID_EVENTS.includes(event.type) || event.actor_id === viewer.id);
};