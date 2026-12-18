import api from './axios';
import { unwrap, compact, buildBody } from './helpers';

export const getAdminStats = (config) => api.get('/admin/stats', config);

export const listUsers = (params, config) => api.get('/admin/users', { params: compact(params), ...config });

export const updateUserStatus = (id, status) => unwrap(api.patch(`/admin/users/${id}/status`, { status }));

export const setUserVerified = (id, isVerified) => unwrap(api.patch(`/admin/users/${id}/verify`, { isVerified }));

export const listAdminShipments = (params, config) =>
  api.get('/admin/shipments', { params: compact(params), ...config });

export const createAdminShipment = (payload, file) => unwrap(api.post('/admin/shipments', buildBody(payload, file)));

export const updateAdminShipment = (id, payload) => unwrap(api.patch(`/admin/shipments/${id}`, compact(payload)));

export const deleteAdminShipment = (id) => unwrap(api.delete(`/admin/shipments/${id}`));

export const listAdminBids = (params, config) => api.get('/admin/bids', { params: compact(params), ...config });

export const updateAdminBid = (id, payload) => unwrap(api.patch(`/admin/bids/${id}`, payload));

export const deleteAdminBid = (id) => unwrap(api.delete(`/admin/bids/${id}`));