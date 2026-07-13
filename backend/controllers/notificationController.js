const Notification = require('../models/Notification');
const User = require('../models/User');
const { paginate, createNotification } = require('../utils/helpers');

exports.list = async (req, res) => {
  const { skip, limit, page } = paginate(req.query, req.query.page, req.query.limit || 20);
  const filter = { user: req.user._id };
  const [notifications, total, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: req.user._id, isRead: false }),
  ]);
  res.json({ notifications, total, page, pages: Math.ceil(total / limit) || 1, unread });
};

exports.markRead = async (req, res) => {
  if (req.params.id === 'all') {
    await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
    return res.json({ message: 'All marked as read' });
  }
  await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { isRead: true }
  );
  res.json({ message: 'Marked as read' });
};

exports.broadcast = async (req, res) => {
  const { title, message, type = 'announcement' } = req.body;
  if (!title || !message) return res.status(400).json({ message: 'Title and message required' });

  const users = await User.find({ role: 'user', isSuspended: false }).select('_id');
  await Promise.all(
    users.map((u) =>
      createNotification({
        user: u._id,
        title,
        message,
        type,
        createdBy: req.user._id,
      })
    )
  );
  res.json({ message: `Sent to ${users.length} users` });
};
