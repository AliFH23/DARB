import * as shipmentService from '../services/shipment.service.js';
import * as bidService from '../services/bid.service.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { toPublicUrl, deleteUploadedFile } from '../utils/files.js';

const withUploadCleanup = async (req, action) => {
  try {
    return await action();
  } catch (error) {
    await deleteUploadedFile(toPublicUrl(req.file));
    throw error;
  }
};

export const getOpenShipments = async (req, res) => {
  const { items, meta } = await shipmentService.listOpen(req.user, req.query);
  sendSuccess(res, { message: 'Open shipments fetched', data: items, meta });
};

export const getMyShipments = async (req, res) => {
  const { items, meta } = await shipmentService.listMine(req.user, req.query);
  sendSuccess(res, { message: 'Your shipments fetched', data: items, meta });
};

export const getAssignedShipments = async (req, res) => {
  const { items, meta } = await shipmentService.listAssigned(req.user, req.query);
  sendSuccess(res, { message: 'Assigned shipments fetched', data: items, meta });
};

export const getShipment = async (req, res) => {
  const shipment = await shipmentService.getById(req.params.id, req.user);
  sendSuccess(res, { message: 'Shipment fetched', data: shipment });
};

export const createShipment = async (req, res) => {
  const shipment = await withUploadCleanup(req, () =>
    shipmentService.create(req.user, req.body, toPublicUrl(req.file)),
  );
  sendSuccess(res, { statusCode: 201, message: 'Shipment created', data: shipment });
};

export const updateShipment = async (req, res) => {
  const shipment = await withUploadCleanup(req, () =>
    shipmentService.update(req.params.id, req.user, req.body, toPublicUrl(req.file)),
  );
  sendSuccess(res, { message: 'Shipment updated', data: shipment });
};

export const cancelShipment = async (req, res) => {
  const shipment = await shipmentService.cancel(req.params.id, req.user);
  sendSuccess(res, { message: 'Shipment cancelled', data: shipment });
};

export const startShipment = async (req, res) => {
  const shipment = await shipmentService.startTransit(req.params.id, req.user);
  sendSuccess(res, { message: 'Shipment is now in transit', data: shipment });
};

export const regenerateOtp = async (req, res) => {
  const shipment = await shipmentService.regenerateOtp(req.params.id, req.user);
  sendSuccess(res, { message: 'New delivery OTP generated', data: shipment });
};

export const verifyDelivery = async (req, res) => {
  const shipment = await shipmentService.verifyDelivery(req.params.id, req.user, req.body.otp);
  sendSuccess(res, { message: 'Delivery confirmed', data: shipment });
};

export const getShipmentBids = async (req, res) => {
  const bids = await bidService.listForShipment(req.params.id, req.user);
  sendSuccess(res, { message: 'Bids fetched', data: bids });
};

export const createBid = async (req, res) => {
  const bid = await bidService.create(req.params.id, req.user, req.body);
  sendSuccess(res, { statusCode: 201, message: 'Bid submitted', data: bid });
};