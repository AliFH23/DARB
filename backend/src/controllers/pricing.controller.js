import * as pricingService from '../services/pricing.service.js';

export const estimate = async (req, res) => {
  const data = await pricingService.estimate(req.query);
  res.json({ success: true, message: 'Price estimate calculated', data });
};