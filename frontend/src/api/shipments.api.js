import api from './axios';
import { unwrap, buildBody, compact } from './helpers';

export const listOpenShipments = (params, config) =>
  api.get('/shipments/open', { params: compact(params), ...config });

export const listMyShipments = (params, config) =>
  api.get('/shipments/mine', { params: compact(params), ...config });

export const listAssignedShipments = (params, config) =>
  api.get('/shipments/assigned', { params: compact(params), ...config });

export const getShipment = (id, config) => api.get(`/shipments/${id}`, config);

export const createShipment = (payload, file) => unwrap(api.post('/shipments', buildBody(payload, file)));

export const cancelShipment = (id) => unwrap(api.patch(`/shipments/${id}/cancel`));

export const startShipment = (id) => unwrap(api.patch(`/shipments/${id}/start`));

export const regenerateOtp = (id) => unwrap(api.post(`/shipments/${id}/regenerate-otp`));

export const verifyDelivery = (id, otp) => unwrap(api.post(`/shipments/${id}/verify-delivery`, { otp }));

export const listShipmentBids = (id, config) => api.get(`/shipments/${id}/bids`, config);

export const createBid = (shipmentId, payload) =>
  unwrap(api.post(`/shipments/${shipmentId}/bids`, compact(payload)));