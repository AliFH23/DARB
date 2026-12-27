import * as adminService from '../services/admin.service.js';
import * as shipmentService from '../services/shipment.service.js';
import * as bidService from '../services/bid.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { toPublicUrl, deleteUploadedFile } from '../utils/files.js';
import { securityLog } from '../utils/logger.js';


const withUploadCleanup = async (req, action) => {
  try {
    return await action();
  } catch (error) {
    await deleteUploadedFile(toPublicUrl(req.file));
    throw error;
  }
};

export const getStats = async (req, res) => {
  const stats = await adminService.getStats();
  sendSuccess(res, { message: 'Dashboard stats fetched', data: stats });
};

export const getUsers = async (req, res) => {
  const { items, meta } = await adminService.listUsers(req.query);
  sendSuccess(res, { message: 'Users fetched', data: items, meta });
};

export const getUser = async (req, res) => {
  const user = await adminService.getUser(req.params.id);
  sendSuccess(res, { message: 'User fetched', data: user });
};

export const updateUserStatus = async (req, res) => {
  const user = await adminService.updateUserStatus(req.user.id, req.params.id, req.body.status);
  securityLog.info('admin_action', {
    action: `user_${req.body.status}`,
    adminId: req.user.id,
    targetUserId: req.params.id,
  });
  sendSuccess(res, { message: `User ${req.body.status === 'active' ? 'activated' : 'suspended'}`, data: user });
};

export const verifyUser = async (req, res) => {
  const user = await adminService.setUserVerified(req.params.id, req.body.isVerified);
  securityLog.info('admin_action', {
    action: req.body.isVerified ? 'user_verified' : 'user_unverified',
    adminId: req.user.id,
    targetUserId: req.params.id,
  });
  sendSuccess(res, { message: req.body.isVerified ? 'User verified' : 'Verification removed', data: user });
};

export const getShipments = async (req, res) => {
  const { items, meta } = await shipmentService.adminList(req.user, req.query);
  sendSuccess(res, { message: 'Shipments fetched', data: items, meta });
};

export const getShipment = async (req, res) => {
  const shipment = await shipmentService.getById(req.params.id, req.user);
  sendSuccess(res, { message: 'Shipment fetched', data: shipment });
};

export const createShipment = async (req, res) => {
  const shipment = await withUploadCleanup(req, () =>
    shipmentService.adminCreate(req.user, req.body, toPublicUrl(req.file)),
  );
  sendSuccess(res, { statusCode: 201, message: 'Shipment created', data: shipment });
};

export const updateShipment = async (req, res) => {
  const shipment = await withUploadCleanup(req, () =>
    shipmentService.adminUpdate(req.params.id, req.user, req.body, toPublicUrl(req.file)),
  );
  sendSuccess(res, { message: 'Shipment updated', data: shipment });
};

export const deleteShipment = async (req, res) => {
  await shipmentService.adminRemove(req.params.id);
  sendSuccess(res, { message: 'Shipment deleted' });
};

export const getBids = async (req, res) => {
  const { items, meta } = await bidService.adminList(req.query);
  sendSuccess(res, { message: 'Bids fetched', data: items, meta });
};

export const createBid = async (req, res) => {
  const bid = await bidService.adminCreate(req.body);
  sendSuccess(res, { statusCode: 201, message: 'Bid created', data: bid });
};

export const updateBid = async (req, res) => {
  const bid = await bidService.adminUpdate(req.params.id, req.body);
  sendSuccess(res, { message: 'Bid updated', data: bid });
};

export const deleteBid = async (req, res) => {
  await bidService.adminRemove(req.params.id);
  sendSuccess(res, { message: 'Bid deleted' });
};