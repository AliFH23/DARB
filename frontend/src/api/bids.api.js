import api from './axios';
import { unwrap, compact } from './helpers';

export const listMyBids = (params, config) => api.get('/bids/mine', { params: compact(params), ...config });

export const acceptBid = (id) => unwrap(api.post(`/bids/${id}/accept`));

export const withdrawBid = (id) => unwrap(api.delete(`/bids/${id}`));