import { query } from '../config/db.js';
import ApiError from '../utils/ApiError.js';

const OPEN_STATUSES = ['accepted', 'in_transit'];

const SELECT_MESSAGES = `
  SELECT m.id, m.shipment_id, m.body, m.read_at, m.created_at,
         m.sender_id, sender.full_name AS sender_name, m.recipient_id
  FROM messages m
  JOIN users sender ON sender.id = m.sender_id`;

const getConversation = async (shipmentId, viewer) => {
  const { rows } = await query(
    'SELECT id, shipper_id, carrier_id, status FROM shipments WHERE id = $1',
    [shipmentId],
  );
  const shipment = rows[0];

  if (!shipment) {
    throw ApiError.notFound('Shipment not found');
  }

  const isShipper = shipment.shipper_id === viewer.id;
  const isCarrier = shipment.carrier_id !== null && shipment.carrier_id === viewer.id;

  if (!isShipper && !isCarrier) {
    throw ApiError.forbidden('Only the shipment parties can access this conversation');
  }

  if (!shipment.carrier_id) {
    throw ApiError.conflict('The conversation opens once a bid is accepted');
  }

  return {
    shipment,
    otherPartyId: isShipper ? shipment.carrier_id : shipment.shipper_id,
  };
};

export const list = async (shipmentId, viewer, { before, limit }) => {
  const { shipment } = await getConversation(shipmentId, viewer);

  const { rows } = await query(
    `${SELECT_MESSAGES}
     WHERE m.shipment_id = $1 AND ($2::bigint IS NULL OR m.id < $2::bigint)
     ORDER BY m.id DESC
     LIMIT $3`,
    [shipment.id, before ?? null, limit],
  );

  const items = rows.reverse();

  return {
    items,
    nextCursor: rows.length === limit ? items[0].id : null,
    isOpen: OPEN_STATUSES.includes(shipment.status),
  };
};

export const send = async (shipmentId, viewer, { body }) => {
  const { shipment, otherPartyId } = await getConversation(shipmentId, viewer);

  if (!OPEN_STATUSES.includes(shipment.status)) {
    throw ApiError.conflict('This conversation is closed');
  }

  const { rows } = await query(
    `INSERT INTO messages (shipment_id, sender_id, recipient_id, body)
     VALUES ($1, $2, $3, $4)
     RETURNING id, shipment_id, sender_id, recipient_id, body, read_at, created_at`,
    [shipment.id, viewer.id, otherPartyId, body],
  );

  return rows[0];
};

export const markRead = async (shipmentId, viewer) => {
  const { shipment } = await getConversation(shipmentId, viewer);

  const { rowCount } = await query(
    `UPDATE messages SET read_at = NOW()
     WHERE shipment_id = $1 AND recipient_id = $2 AND read_at IS NULL`,
    [shipment.id, viewer.id],
  );

  return { updated: rowCount };
};

export const getForPush = async (id) => {
  const { rows } = await query(`${SELECT_MESSAGES} WHERE m.id = $1`, [id]);
  return rows[0] ?? null;
};