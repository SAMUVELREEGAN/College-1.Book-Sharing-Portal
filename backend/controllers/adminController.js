const Category = require('../models/Category');
const Settings = require('../models/Settings');
const Report = require('../models/Report');
const User = require('../models/User');
const Book = require('../models/Book');
const BorrowRequest = require('../models/BorrowRequest');
const ExchangeRequest = require('../models/ExchangeRequest');
const { paginate } = require('../utils/helpers');

exports.listCategories = async (_req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ name: 1 });
  res.json({ categories });
};

exports.createCategory = async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ category });
};

exports.updateCategory = async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!category) return res.status(404).json({ message: 'Category not found' });
  res.json({ category });
};

exports.deleteCategory = async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  res.json({ message: 'Category deleted' });
};

exports.getSettings = async (_req, res) => {
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  res.json({ settings });
};

exports.updateSettings = async (req, res) => {
  let settings = await Settings.findOne();
  if (!settings) settings = await Settings.create({});
  Object.assign(settings, req.body);
  if (req.files?.logo?.[0]) settings.logo = `/uploads/${req.files.logo[0].filename}`;
  if (req.files?.banner?.[0]) settings.banner = `/uploads/${req.files.banner[0].filename}`;
  await settings.save();
  res.json({ settings });
};

exports.createReport = async (req, res) => {
  const report = await Report.create({ ...req.body, reporter: req.user._id });
  res.status(201).json({ report });
};

exports.listReports = async (req, res) => {
  const { skip, limit, page } = paginate(req.query, req.query.page, req.query.limit);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  const [reports, total] = await Promise.all([
    Report.find(filter).populate('reporter', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Report.countDocuments(filter),
  ]);
  res.json({ reports, total, page, pages: Math.ceil(total / limit) || 1 });
};

exports.updateReport = async (req, res) => {
  const report = await Report.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!report) return res.status(404).json({ message: 'Report not found' });
  res.json({ report });
};

exports.adminDashboard = async (_req, res) => {
  const [
    totalUsers,
    totalBooks,
    activeBorrowings,
    exchangeRequests,
    categories,
    openReports,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Book.countDocuments(),
    BorrowRequest.countDocuments({ status: 'Approved' }),
    ExchangeRequest.countDocuments({ status: 'Pending' }),
    Category.countDocuments(),
    Report.countDocuments({ status: 'Open' }),
  ]);

  const months = [];
  for (let i = 5; i >= 0; i -= 1) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    months.push({ year: d.getFullYear(), month: d.getMonth() });
  }

  const monthly = await Promise.all(
    months.map(async ({ year, month }) => {
      const start = new Date(year, month, 1);
      const end = new Date(year, month + 1, 1);
      const [users, books, borrows, exchanges] = await Promise.all([
        User.countDocuments({ createdAt: { $gte: start, $lt: end }, role: 'user' }),
        Book.countDocuments({ createdAt: { $gte: start, $lt: end } }),
        BorrowRequest.countDocuments({ createdAt: { $gte: start, $lt: end } }),
        ExchangeRequest.countDocuments({ createdAt: { $gte: start, $lt: end } }),
      ]);
      return {
        label: start.toLocaleString('default', { month: 'short' }),
        users,
        books,
        borrows,
        exchanges,
      };
    })
  );

  res.json({
    stats: {
      totalUsers,
      totalBooks,
      activeBorrowings,
      exchangeRequests,
      categories,
      reports: openReports,
    },
    monthly,
  });
};

exports.exportReport = async (req, res) => {
  const type = req.query.type || 'users';
  let rows = [];

  if (type === 'users') {
    const users = await User.find({ role: 'user' }).select('name email college department createdAt');
    rows = users.map((u) => ({
      name: u.name,
      email: u.email,
      college: u.college,
      department: u.department,
      joined: u.createdAt,
    }));
  } else if (type === 'books') {
    const books = await Book.find().populate('owner', 'name').populate('category', 'name');
    rows = books.map((b) => ({
      title: b.title,
      author: b.author,
      category: b.category?.name,
      owner: b.owner?.name,
      availability: b.availability,
    }));
  } else if (type === 'borrows') {
    const borrows = await BorrowRequest.find()
      .populate('book', 'title')
      .populate('requester', 'name')
      .populate('owner', 'name');
    rows = borrows.map((b) => ({
      book: b.book?.title,
      requester: b.requester?.name,
      owner: b.owner?.name,
      status: b.status,
      date: b.createdAt,
    }));
  } else if (type === 'exchanges') {
    const exchanges = await ExchangeRequest.find()
      .populate('requestedBook', 'title')
      .populate('offeredBook', 'title')
      .populate('requester', 'name');
    rows = exchanges.map((e) => ({
      requested: e.requestedBook?.title,
      offered: e.offeredBook?.title,
      requester: e.requester?.name,
      status: e.status,
      date: e.createdAt,
    }));
  }

  const format = req.query.format || 'json';
  if (format === 'csv') {
    if (!rows.length) return res.type('text/csv').send('');
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    res.setHeader('Content-Disposition', `attachment; filename=${type}-report.csv`);
    return res.type('text/csv').send(csv);
  }

  res.json({ type, rows, count: rows.length });
};
