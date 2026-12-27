import { query } from '../config/db.js';
import ApiError from '../utils/ApiError.js';

const BID_EVENTS = ['bid_placed', 'bid_withdrawn'];

export const record = (client, { shipmentId, actorId, type, metadata = {} }) =>
  client.query(
    `INSERT INTO shipment_events (shipment_id, actor_id, type, metadata)
     VALUES ($1, $2, $3, $4)`,
    [shipmentId, actorId ?? null, type, metadata],
  );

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