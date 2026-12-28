import * as tripService from '../services/trip.service.js';

export const create = async (req, res) => {
  const data = await tripService.create(req.user, req.body);
  res.status(201).json({ success: true, message: 'Trip posted', data });
};

export const listMine = async (req, res) => {
  const { items, meta } = await tripService.listMine(req.user, req.query);
  res.json({ success: true, message: 'Trips retrieved', data: items, meta });
};

export const cancel = async (req, res) => {
  const data = await tripService.cancel(req.params.id, req.user);
  res.json({ success: true, message: 'Trip cancelled', data });
};

export const getMatches = async (req, res) => {
  const { items, meta } = await tripService.getMatches(req.params.id, req.user, req.query);
  res.json({ success: true, message: 'Matching shipments retrieved', data: items, meta });
};

export const getForShipment = async (req, res) => {
  const data = await tripService.getForShipment(req.params.id, req.user);
  res.json({ success: true, message: 'Matching trips retrieved', data });
};