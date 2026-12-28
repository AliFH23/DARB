import * as analyticsService from '../services/analytics.service.js';

export const getAnalytics = async (req, res) => {
  const data = await analyticsService.getAnalytics(req.query.days);
  res.json({ success: true, message: 'Analytics retrieved', data });
};