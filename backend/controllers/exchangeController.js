const ExchangeRequest = require('../models/ExchangeRequest');
const Book = require('../models/Book');
const { createNotification, paginate } = require('../utils/helpers');

exports.create = async (req, res) => {
  const { requestedBookId, offeredBookId, message } = req.body;
  const requestedBook = await Book.findById(requestedBookId);
  const offeredBook = await Book.findById(offeredBookId);

  if (!requestedBook || !offeredBook) return res.status(404).json({ message: 'Book not found' });
  if (String(offeredBook.owner) !== String(req.user._id)) {
    return res.status(403).json({ message: 'Offer must be your book' });
  }
  if (String(requestedBook.owner) === String(req.user._id)) {
    return res.status(400).json({ message: 'Cannot exchange with yourself' });
  }
  if (requestedBook.availability !== 'Available' || offeredBook.availability !== 'Available') {
    return res.status(400).json({ message: 'Both books must be available' });
  }

  const exchange = await ExchangeRequest.create({
    requestedBook: requestedBook._id,
    offeredBook: offeredBook._id,
    requester: req.user._id,
    owner: requestedBook.owner,
    message: message || '',
  });

  await createNotification({
    user: requestedBook.owner,
    title: 'Exchange offer',
    message: `${req.user.name} offered an exchange for "${requestedBook.title}"`,
    type: 'exchange',
    link: '/activity',
  });

  await exchange.populate(['requestedBook', 'offeredBook', 'requester', 'owner']);
  res.status(201).json({ exchange });
};

exports.myExchanges = async (req, res) => {
  const { skip, limit, page } = paginate(req.query, req.query.page, req.query.limit);
  const filter = {
    $or: [{ requester: req.user._id }, { owner: req.user._id }],
  };
  if (req.query.status) filter.status = req.query.status;

  const [exchanges, total] = await Promise.all([
    ExchangeRequest.find(filter)
      .populate('requestedBook', 'title images author')
      .populate('offeredBook', 'title images author')
      .populate('requester', 'name avatar')
      .populate('owner', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ExchangeRequest.countDocuments(filter),
  ]);
  res.json({ exchanges, total, page, pages: Math.ceil(total / limit) || 1 });
};

exports.updateStatus = async (req, res) => {
  const exchange = await ExchangeRequest.findById(req.params.id)
    .populate('requestedBook')
    .populate('offeredBook');
  if (!exchange) return res.status(404).json({ message: 'Exchange not found' });

  const { status } = req.body;
  const isOwner = String(exchange.owner) === String(req.user._id);
  const isRequester = String(exchange.requester) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';

  if (status === 'Cancelled' && !isRequester && !isAdmin) {
    return res.status(403).json({ message: 'Not allowed' });
  }
  if (['Accepted', 'Rejected'].includes(status) && !isOwner && !isAdmin) {
    return res.status(403).json({ message: 'Not allowed' });
  }
  if (['Completed', 'Disputed', 'Cancelled'].includes(status) === false &&
      !['Accepted', 'Rejected', 'Cancelled', 'Completed', 'Disputed'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  exchange.status = status;
  if (req.body.adminNote) exchange.adminNote = req.body.adminNote;

  if (status === 'Accepted') {
    await Book.updateMany(
      { _id: { $in: [exchange.requestedBook._id, exchange.offeredBook._id] } },
      { availability: 'Exchanging' }
    );
    await createNotification({
      user: exchange.requester,
      title: 'Exchange accepted',
      message: `Your exchange for "${exchange.requestedBook.title}" was accepted`,
      type: 'exchange',
      link: '/activity',
    });
  }
  if (status === 'Completed') {
    await Book.findByIdAndUpdate(exchange.requestedBook._id, { availability: 'Available' });
    await Book.findByIdAndUpdate(exchange.offeredBook._id, { availability: 'Available' });
  }
  if (['Rejected', 'Cancelled'].includes(status)) {
    await Book.updateMany(
      { _id: { $in: [exchange.requestedBook._id, exchange.offeredBook._id] } },
      { availability: 'Available' }
    );
  }

  await exchange.save();
  res.json({ exchange, message: `Exchange ${status.toLowerCase()}` });
};

exports.adminList = async (req, res) => {
  const { skip, limit, page } = paginate(req.query, req.query.page, req.query.limit);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [exchanges, total] = await Promise.all([
    ExchangeRequest.find(filter)
      .populate('requestedBook', 'title')
      .populate('offeredBook', 'title')
      .populate('requester', 'name email')
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    ExchangeRequest.countDocuments(filter),
  ]);
  res.json({ exchanges, total, page, pages: Math.ceil(total / limit) || 1 });
};
