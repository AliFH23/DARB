import * as bidService from '../services/bid.service.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getMyBids = async (req, res) => {
  const { items, meta } = await bidService.listMine(req.user, req.query);
  sendSuccess(res, { message: 'Your bids fetched', data: items, meta });
};

export const acceptBid = async (req, res) => {
  const shipment = await bidService.accept(req.params.id, req.user);
  sendSuccess(res, { message: 'Bid accepted. Share the OTP only with the receiver.', data: shipment });
};

export const withdrawBid = async (req, res) => {
  await bidService.withdraw(req.params.id, req.user);
  sendSuccess(res, { message: 'Bid withdrawn' });
};