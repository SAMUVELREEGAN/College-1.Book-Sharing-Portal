const Book = require('../models/Book');
const Review = require('../models/Review');
const { paginate } = require('../utils/helpers');

exports.createBook = async (req, res) => {
  const images = (req.files || []).map((f) => `/uploads/${f.filename}`);
  const book = await Book.create({
    ...req.body,
    owner: req.user._id,
    college: req.body.college || req.user.college,
    images,
  });
  const populated = await book.populate(['category', 'owner']);
  res.status(201).json({ book: populated });
};

exports.getBooks = async (req, res) => {
  const { skip, limit, page } = paginate(req.query, req.query.page, req.query.limit);
  const filter = { isHidden: false, isApproved: true };

  if (req.query.q) {
    const q = new RegExp(req.query.q, 'i');
    filter.$or = [{ title: q }, { author: q }, { description: q }, { isbn: q }];
  }
  if (req.query.category) filter.category = req.query.category;
  if (req.query.author) filter.author = new RegExp(req.query.author, 'i');
  if (req.query.college) filter.college = new RegExp(req.query.college, 'i');
  if (req.query.availability) filter.availability = req.query.availability;
  if (req.query.owner) filter.owner = req.query.owner;
  if (req.query.mine === 'true') filter.owner = req.user?._id;

  let sort = { createdAt: -1 };
  if (req.query.sort === 'requested') sort = { requestCount: -1 };
  if (req.query.sort === 'rating') sort = { averageRating: -1 };

  const [books, total] = await Promise.all([
    Book.find(filter)
      .populate('category', 'name')
      .populate('owner', 'name college avatar')
      .sort(sort)
      .skip(skip)
      .limit(limit),
    Book.countDocuments(filter),
  ]);

  res.json({ books, total, page, pages: Math.ceil(total / limit) || 1 });
};

exports.getBook = async (req, res) => {
  const book = await Book.findById(req.params.id)
    .populate('category', 'name')
    .populate('owner', 'name college department avatar about phone email isOnline');
  if (!book || (book.isHidden && req.user?.role !== 'admin' && String(book.owner._id) !== String(req.user?._id))) {
    return res.status(404).json({ message: 'Book not found' });
  }

  const reviews = await Review.find({ book: book._id, isHidden: false })
    .populate('user', 'name avatar')
    .sort({ createdAt: -1 });

  const similar = await Book.find({
    _id: { $ne: book._id },
    category: book.category,
    isHidden: false,
    isApproved: true,
  })
    .limit(6)
    .populate('owner', 'name')
    .populate('category', 'name');

  res.json({ book, reviews, similar });
};

exports.updateBook = async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found' });

  const isOwner = String(book.owner) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not allowed' });
  }

  const fields = [
    'title', 'author', 'publication', 'isbn', 'description', 'condition',
    'category', 'availability', 'college', 'isHidden', 'isApproved',
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) book[f] = req.body[f];
  });

  if (req.files?.length) {
    book.images = [...book.images, ...req.files.map((f) => `/uploads/${f.filename}`)];
  }

  await book.save();
  await book.populate(['category', 'owner']);
  res.json({ book, message: 'Book updated' });
};

exports.deleteBook = async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found' });

  const isOwner = String(book.owner) === String(req.user._id);
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not allowed' });
  }

  await book.deleteOne();
  res.json({ message: 'Book deleted' });
};

exports.adminAllBooks = async (req, res) => {
  const { skip, limit, page } = paginate(req.query, req.query.page, req.query.limit);
  const filter = {};
  if (req.query.q) {
    const q = new RegExp(req.query.q, 'i');
    filter.$or = [{ title: q }, { author: q }];
  }
  if (req.query.hidden === 'true') filter.isHidden = true;

  const [books, total] = await Promise.all([
    Book.find(filter)
      .populate('category', 'name')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Book.countDocuments(filter),
  ]);
  res.json({ books, total, page, pages: Math.ceil(total / limit) || 1 });
};
