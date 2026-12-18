import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';


const PG_ERRORS = {
  23505: { statusCode: 409, message: 'This record already exists' },
  23503: { statusCode: 409, message: 'Related record is missing or still in use' },
  23514: { statusCode: 400, message: 'Data violates a validation rule' },
  '22P02': { statusCode: 400, message: 'Invalid input format' },
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let message = 'Internal server error';
  let errors = null;

  if (err instanceof ApiError) {
    ({ statusCode, message, errors } = err);
  } else if (PG_ERRORS[err.code]) {
    ({ statusCode, message } = PG_ERRORS[err.code]);
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON body';
  }

  const isDev = !env.isProduction;

  if (statusCode === 500) {
    console.error(err);
  }

  const body = { success: false, message };

  if (errors) {
    body.errors = errors;
  }

  if (isDev && statusCode === 500) {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
};

export default errorHandler;