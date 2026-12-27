import * as settingsService from '../services/settings.service.js';
import { securityLog } from '../utils/logger.js';

export const getSettings = async (req, res) => {
  const data = await settingsService.getSettings();
  res.json({ success: true, message: 'Platform settings retrieved', data });
};

export const updateCommission = async (req, res) => {
  const previous = await settingsService.getSettings();
  const data = await settingsService.updateCommissionRate(req.body.commissionRate, req.user.id);

  securityLog.info('admin_action', {
    action: 'update_commission_rate',
    adminId: req.user.id,
    from: previous.commissionRate,
    to: data.commissionRate,
  });

  res.json({ success: true, message: 'Commission rate updated', data });
};