const Notification = require('../models/Notification');
const { sendResponse } = require('../utils/response');

const getNotifications = async (req, res, next) => {
  try {
    const { is_read, limit } = req.query;
    const filters = {};
    
    if (is_read !== undefined) {
      filters.is_read = is_read === 'true';
    }
    if (limit) {
      filters.limit = parseInt(limit);
    }

    const notifications = await Notification.findByUserId(req.user.id, filters);
    const unreadCount = await Notification.getUnreadCount(req.user.id);

    sendResponse(res, 200, true, 'Notifications retrieved successfully', {
      notifications,
      unreadCount
    });
  } catch (error) {
    next(error);
  }
};

const getUnreadCount = async (req, res, next) => {
  try {
    const count = await Notification.getUnreadCount(req.user.id);
    sendResponse(res, 200, true, 'Unread count retrieved successfully', { count });
  } catch (error) {
    next(error);
  }
};

const markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updated = await Notification.markAsRead(id, req.user.id);
    
    if (!updated) {
      return sendResponse(res, 404, false, 'Notification not found.');
    }

    sendResponse(res, 200, true, 'Notification marked as read');
  } catch (error) {
    next(error);
  }
};

const markAllAsRead = async (req, res, next) => {
  try {
    const count = await Notification.markAllAsRead(req.user.id);
    sendResponse(res, 200, true, 'All notifications marked as read', { count });
  } catch (error) {
    next(error);
  }
};

const deleteNotification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const deleted = await Notification.delete(id, req.user.id);
    
    if (!deleted) {
      return sendResponse(res, 404, false, 'Notification not found.');
    }

    sendResponse(res, 200, true, 'Notification deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification
};

