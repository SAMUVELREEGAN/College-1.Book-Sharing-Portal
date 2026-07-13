const Review = require('../models/Review');
const Book = require('../models/Book');
const { paginate } = require('../utils/helpers');

async function refreshBookRating(bookId) {
  const stats = await Review.aggregate([
    { $match: { book: bookId, isHidden: false } },
    { $group: { _id: '$book', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const avg = stats[0]?.avg || 0;
  const count = stats[0]?.count || 0;
  await Book.findByIdAndUpdate(bookId, {
    averageRating: Math.round(avg * 10) / 10,
    reviewCount: count,
  });
}

exports.create = async (req, res) => {
  const { bookId, rating, comment } = req.body;
  const book = await Book.findById(bookId);
  if (!book) return res.status(404).json({ message: 'Book not found' });

  try {
    const review = await Review.create({
      book: bookId,
      user: req.user._id,
      rating,
      comment,
    });
    await refreshBookRating(book._id);
    await review.populate('user', 'name avatar');
    res.status(201).json({ review });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ message: 'You already reviewed this book' });
    throw err;
  }
};

exports.update = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  if (String(review.user) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not allowed' });
  }
  if (req.body.rating !== undefined) review.rating = req.body.rating;
  if (req.body.comment !== undefined) review.comment = req.body.comment;
  await review.save();
  await refreshBookRating(review.book);
  await review.populate('user', 'name avatar');
  res.json({ review });
};

exports.remove = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  if (String(review.user) !== String(req.user._id) && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not allowed' });
  }
  const bookId = review.book;
  await review.deleteOne();
  await refreshBookRating(bookId);
  res.json({ message: 'Review deleted' });
};

exports.adminList = async (req, res) => {
  const { skip, limit, page } = paginate(req.query, req.query.page, req.query.limit);
  const [reviews, total] = await Promise.all([
    Review.find()
      .populate('user', 'name email')
      .populate('book', 'title')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments(),
  ]);
  res.json({ reviews, total, page, pages: Math.ceil(total / limit) || 1 });
};
