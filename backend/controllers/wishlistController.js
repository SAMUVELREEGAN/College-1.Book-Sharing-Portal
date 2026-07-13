const Wishlist = require('../models/Wishlist');
const { paginate } = require('../utils/helpers');

exports.add = async (req, res) => {
  try {
    const item = await Wishlist.create({ user: req.user._id, book: req.body.bookId });
    await item.populate('book');
    res.status(201).json({ item });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'Already in wishlist' });
    throw err;
  }
};

exports.remove = async (req, res) => {
  await Wishlist.findOneAndDelete({ user: req.user._id, book: req.params.bookId });
  res.json({ message: 'Removed from wishlist' });
};

exports.list = async (req, res) => {
  const { skip, limit, page } = paginate(req.query, req.query.page, req.query.limit);
  const filter = { user: req.user._id };
  const [items, total] = await Promise.all([
    Wishlist.find(filter)
      .populate({
        path: 'book',
        populate: [
          { path: 'owner', select: 'name college' },
          { path: 'category', select: 'name' },
        ],
      })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Wishlist.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) || 1 });
};

exports.check = async (req, res) => {
  const item = await Wishlist.findOne({ user: req.user._id, book: req.params.bookId });
  res.json({ wished: Boolean(item) });
};
