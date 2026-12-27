import * as eventService from '../services/event.service.js';

export const getShipmentEvents = async (req, res) => {
  const data = await eventService.listForShipment(req.params.id, req.user);
  res.json({ success: true, message: 'Shipment timeline retrieved', data });
};