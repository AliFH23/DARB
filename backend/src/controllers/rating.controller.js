import * as ratingService from '../services/rating.service.js';

export const create = async (req, res) => {
  const data = await ratingService.create(req.params.id, req.user, req.body);
  res.status(201).json({ success: true, message: 'Rating submitted', data });
};

export const listForUser = async (req, res) => {
  const { summary, items, meta } = await ratingService.listForUser(req.params.id, req.query);
  res.json({ success: true, message: 'Ratings retrieved', data: { summary, items }, meta });
};