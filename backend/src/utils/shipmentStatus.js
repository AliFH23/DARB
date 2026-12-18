import ApiError from './ApiError.js';

export const SHIPMENT_STATUSES = ['pending', 'accepted', 'in_transit', 'delivered', 'cancelled'];

const TRANSITIONS = {
  pending: ['accepted', 'cancelled'],
  accepted: ['in_transit', 'cancelled'],
  in_transit: ['delivered'],
  delivered: [],
  cancelled: [],
};

export const assertTransition = (from, to) => {
  if (!TRANSITIONS[from]?.includes(to)) {
    throw ApiError.conflict(`Cannot change shipment status from ${from} to ${to}`);
  }
};