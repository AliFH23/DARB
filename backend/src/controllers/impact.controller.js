import * as impactService from '../services/impact.service.js';

export const getPublic = async (req, res) => {
  const data = await impactService.getPublic();
  res.json({ success: true, message: 'Platform impact retrieved', data });
};

export const getMine = async (req, res) => {
  const data = await impactService.getForCarrier(req.user.id);
  res.json({ success: true, message: 'Your impact retrieved', data });
};