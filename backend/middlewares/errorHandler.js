const { sendResponse } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Validation errors
  if (err.name === 'ValidationError') {
    return sendResponse(res, 400, false, err.message);
  }

  // MySQL errors
  if (err.code === 'ER_DUP_ENTRY') {
    return sendResponse(res, 409, false, 'Duplicate entry. This record already exists.');
  }

  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return sendResponse(res, 400, false, 'Invalid reference. Related record does not exist.');
  }

  // Default error
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  return sendResponse(res, statusCode, false, message);
};

module.exports = errorHandler;

