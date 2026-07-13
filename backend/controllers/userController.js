const User = require('../models/User');
const Book = require('../models/Book');
const BorrowRequest = require('../models/BorrowRequest');
const { paginate } = require('../utils/helpers');

exports.getProfile = async (req, res) => {
  const user = await User.findById(req.params.id || req.user._id).select('-password');
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ user });
};

exports.updateProfile = async (req, res) => {
  const fields = ['name', 'phone', 'college', 'department', 'semester', 'address', 'about'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) req.user[f] = req.body[f];
  });
  if (req.file) req.user.avatar = `/uploads/${req.file.filename}`;
  await req.user.save();
  res.json({ user: req.user, message: 'Profile updated' });
};

exports.dashboardStats = async (req, res) => {
  const userId = req.user._id;
  const [totalShared, borrowed, requested, pending] = await Promise.all([
    Book.countDocuments({ owner: userId, isHidden: false }),
    BorrowRequest.countDocuments({ requester: userId, status: 'Approved' }),
    BorrowRequest.countDocuments({ requester: userId }),
    BorrowRequest.countDocuments({
      $or: [{ requester: userId }, { owner: userId }],
      status: 'Pending',
    }),
  ]);

  res.json({
    stats: {
      totalShared,
      borrowed,
      requested,
      pending,
    },
  });
};

exports.listUsers = async (req, res) => {
  const { skip, limit, page } = paginate(req.query, req.query.page, req.query.limit);
  const filter = { role: 'user' };
  if (req.query.q) {
    filter.$or = [
      { name: new RegExp(req.query.q, 'i') },
      { email: new RegExp(req.query.q, 'i') },
      { college: new RegExp(req.query.q, 'i') },
    ];
  }
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ users, total, page, pages: Math.ceil(total / limit) });
};

exports.updateUserAdmin = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const fields = ['name', 'email', 'phone', 'college', 'department', 'semester', 'isSuspended', 'role'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) user[f] = req.body[f];
  });
  await user.save();
  res.json({ user, message: 'User updated' });
};

exports.deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.role === 'admin') return res.status(400).json({ message: 'Cannot delete admin' });
  await user.deleteOne();
  res.json({ message: 'User deleted' });
};
