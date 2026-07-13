const BorrowRequest = require('../models/BorrowRequest');
const Book = require('../models/Book');
const { createNotification, paginate } = require('../utils/helpers');

exports.create = async (req, res) => {
  const book = await Book.findById(req.params.bookId || req.body.bookId);
  if (!book || book.isHidden) return res.status(404).json({ message: 'Book not found' });
  if (String(book.owner) === String(req.user._id)) {
    return res.status(400).json({ message: 'Cannot request your own book' });
  }
  if (book.availability !== 'Available') {
    return res.status(400).json({ message: 'Book is not available' });
  }

  const existing = await BorrowRequest.findOne({
    book: book._id,
    requester: req.user._id,
    status: 'Pending',
  });
  if (existing) return res.status(400).json({ message: 'Request already pending' });

  const request = await BorrowRequest.create({
    book: book._id,
    requester: req.user._id,
    owner: book.owner,
    message: req.body.message || '',
  });

  book.requestCount += 1;
  await book.save();

  await createNotification({
    user: book.owner,
    title: 'New borrow request',
    message: `${req.user.name} requested "${book.title}"`,
    type: 'general',
    link: '/activity',
    createdBy: req.user._id,
  });

  await request.populate(['book', 'requester', 'owner']);
  res.status(201).json({ request });
};

exports.myRequests = async (req, res) => {
  const { skip, limit, page } = paginate(req.query, req.query.page, req.query.limit);
  const filter = {
    $or: [{ requester: req.user._id }, { owner: req.user._id }],
  };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.role === 'sent') filter.$or = [{ requester: req.user._id }];
  if (req.query.role === 'received') filter.$or = [{ owner: req.user._id }];

  const [requests, total] = await Promise.all([
    BorrowRequest.find(filter)
      .populate('book', 'title images author availability')
      .populate('requester', 'name avatar college')
      .populate('owner', 'name avatar college')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    BorrowRequest.countDocuments(filter),
  ]);
  res.json({ requests, total, page, pages: Math.ceil(total / limit) || 1 });
};

exports.updateStatus = async (req, res) => {
  const request = await BorrowRequest.findById(req.params.id).populate('book');
  if (!request) return res.status(404).json({ message: 'Request not found' });

  const { status } = req.body;
  const isOwner = String(request.owner) === String(req.user._id);
  const isRequester = String(request.requester) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';

  if (status === 'Cancelled') {
    if (!isRequester && !isAdmin) return res.status(403).json({ message: 'Not allowed' });
    if (!['Pending', 'Approved'].includes(request.status)) {
      return res.status(400).json({ message: 'Cannot cancel this request' });
    }
  } else if (['Approved', 'Rejected'].includes(status)) {
    if (!isOwner && !isAdmin) return res.status(403).json({ message: 'Not allowed' });
    if (request.status !== 'Pending') return res.status(400).json({ message: 'Already processed' });
  } else if (status === 'Returned') {
    if (!isOwner && !isAdmin) return res.status(403).json({ message: 'Not allowed' });
    if (request.status !== 'Approved') return res.status(400).json({ message: 'Not approved yet' });
  } else {
    return res.status(400).json({ message: 'Invalid status' });
  }

  request.status = status;
  if (req.body.adminNote) request.adminNote = req.body.adminNote;
  if (status === 'Approved') {
    request.dueDate = req.body.dueDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
    await Book.findByIdAndUpdate(request.book._id, { availability: 'Borrowed' });
    await createNotification({
      user: request.requester,
      title: 'Request approved',
      message: `Your request for "${request.book.title}" was approved`,
      type: 'request_approved',
      link: '/activity',
    });
  }
  if (status === 'Rejected') {
    await createNotification({
      user: request.requester,
      title: 'Request rejected',
      message: `Your request for "${request.book.title}" was rejected`,
      type: 'request_rejected',
      link: '/activity',
    });
  }
  if (status === 'Returned') {
    request.returnedAt = new Date();
    await Book.findByIdAndUpdate(request.book._id, { availability: 'Available' });
    await createNotification({
      user: request.requester,
      title: 'Book returned',
      message: `"${request.book.title}" marked as returned`,
      type: 'book_returned',
      link: '/activity',
    });
  }
  if (status === 'Cancelled' && request.book.availability === 'Borrowed') {
    // only revert if this approved borrow is cancelled
  }

  await request.save();
  await request.populate(['book', 'requester', 'owner']);
  res.json({ request, message: `Request ${status.toLowerCase()}` });
};

exports.adminList = async (req, res) => {
  const { skip, limit, page } = paginate(req.query, req.query.page, req.query.limit);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [requests, total] = await Promise.all([
    BorrowRequest.find(filter)
      .populate('book', 'title')
      .populate('requester', 'name email')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    BorrowRequest.countDocuments(filter),
  ]);
  res.json({ requests, total, page, pages: Math.ceil(total / limit) || 1 });
};
