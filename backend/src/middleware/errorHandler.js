import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import { maskEmail, securityLog } from '../utils/logger.js';

const PG_ERRORS = {
  23505: { statusCode: 409, message: 'This record already exists' },
  23503: { statusCode: 409, message: 'Related record is missing or still in use' },
  23514: { statusCode: 400, message: 'Data violates a validation rule' },
  '22P02': { statusCode: 400, message: 'Invalid input format' },
};

const CONSTRAINT_MESSAGES = {
  users_email_key: 'Email is already registered',
  trucks_plate_number_key: 'A truck with this plate number already exists',
  truck_categories_name_key: 'A category with this name already exists',
  trucks_category_id_fkey: 'Selected category does not exist',
  shipments_category_id_fkey: 'Selected category does not exist',
  shipments_shipper_id_fkey: 'Selected shipper does not exist',
  bids_carrier_id_fkey: 'Selected carrier does not exist',
  uq_one_bid_per_carrier: 'You have already placed a bid on this shipment',
  uq_one_accepted_bid_per_shipment: 'This shipment already has an accepted bid',
  chk_different_cities: 'Origin and destination cities must be different',
  chk_not_self_carry: 'You cannot carry your own shipment',
  chk_carrier_required: 'A shipment needs an assigned carrier before moving to this status',
};

const QUIET_MESSAGES = ['Authentication required', 'Refresh token missing'];

const isSecurityEvent = (statusCode, message) =>
  ([401, 403, 429].includes(statusCode) && !QUIET_MESSAGES.includes(message)) ||
  message.startsWith('Invalid OTP');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let message = 'Internal server error';
  let errors = null;

  if (err instanceof ApiError) {
    ({ statusCode, message, errors } = err);
  } else if (PG_ERRORS[err.code]) {
    ({ statusCode, message } = PG_ERRORS[err.code]);
    message = CONSTRAINT_MESSAGES[err.constraint] ?? message;
  } else if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be 2MB or smaller' : err.message;
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON body';
  }

  if (isSecurityEvent(statusCode, message)) {
    securityLog.warn('security_event', {
      status: statusCode,
      message,
      method: req.method,
      path: req.originalUrl,
      ip: req.ip,
      userId: req.user?.id,
      email: maskEmail(req.body?.email),
    });
  }

  if (statusCode === 500) {
    console.error(err);
  }

  const body = { success: false, message };

  if (errors) {
    body.errors = errors;
  }

  if (!env.isProduction && statusCode === 500) {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
};

export default errorHandler;