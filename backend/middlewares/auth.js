const { verifyToken } = require('../utils/jwt');
const { sendResponse } = require('../utils/response');

const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendResponse(res, 401, false, 'Authentication required. Please provide a valid token.');
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);

    if (!decoded) {
      return sendResponse(res, 401, false, 'Invalid or expired token.');
    }

    req.user = decoded;
    next();
  } catch (error) {
    return sendResponse(res, 401, false, 'Authentication failed.');
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendResponse(res, 401, false, 'Authentication required.');
    }

    if (!roles.includes(req.user.user_type)) {
      return sendResponse(res, 403, false, 'Access denied. Insufficient permissions.');
    }

    next();
  };
};

module.exports = {
  authenticate,
  authorize
};

