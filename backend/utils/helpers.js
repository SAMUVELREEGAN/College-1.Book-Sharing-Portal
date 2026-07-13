const Notification = require('../models/Notification');

exports.createNotification = async ({ user, title, message, type = 'general', link = '', createdBy }) => {
  try {
    return await Notification.create({ user, title, message, type, link, createdBy });
  } catch (err) {
    console.error('Notification error:', err.message);
    return null;
  }
};

exports.paginate = (query, page = 1, limit = 12) => {
  const p = Math.max(1, parseInt(page, 10) || 1);
  const l = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  return {
    skip: (p - 1) * l,
    limit: l,
    page: p,
  };
};

exports.conversationId = (a, b) => [String(a), String(b)].sort().join('_');
