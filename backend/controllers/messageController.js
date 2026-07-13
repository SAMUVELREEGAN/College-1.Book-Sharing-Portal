const Message = require('../models/Message');
const User = require('../models/User');
const { createNotification, conversationId, paginate } = require('../utils/helpers');

exports.send = async (req, res) => {
  const { receiverId, text } = req.body;
  if (!receiverId || (!text && !req.file)) {
    return res.status(400).json({ message: 'Receiver and message required' });
  }

  const receiver = await User.findById(receiverId);
  if (!receiver) return res.status(404).json({ message: 'User not found' });

  const cid = conversationId(req.user._id, receiverId);
  const message = await Message.create({
    conversationId: cid,
    sender: req.user._id,
    receiver: receiverId,
    text: text || '',
    image: req.file ? `/uploads/${req.file.filename}` : '',
  });

  await createNotification({
    user: receiverId,
    title: 'New message',
    message: `${req.user.name}: ${(text || 'Sent an image').slice(0, 80)}`,
    type: 'new_message',
    link: `/chat/${req.user._id}`,
    createdBy: req.user._id,
  });

  await message.populate('sender', 'name avatar isOnline');
  await message.populate('receiver', 'name avatar isOnline');

  const io = req.app.get('io');
  if (io) {
    io.to(String(receiverId)).emit('message', message);
    io.to(String(req.user._id)).emit('message', message);
  }

  res.status(201).json({ message });
};

exports.conversations = async (req, res) => {
  const userId = String(req.user._id);
  const messages = await Message.find({
    $or: [{ sender: req.user._id }, { receiver: req.user._id }],
  })
    .sort({ createdAt: -1 })
    .populate('sender', 'name avatar isOnline lastSeen')
    .populate('receiver', 'name avatar isOnline lastSeen');

  const map = new Map();
  for (const m of messages) {
    const other = String(m.sender._id) === userId ? m.receiver : m.sender;
    const key = String(other._id);
    if (!map.has(key)) {
      map.set(key, {
        user: other,
        lastMessage: m,
        unread: 0,
      });
    }
    if (String(m.receiver._id) === userId && !m.isRead) {
      map.get(key).unread += 1;
    }
  }

  res.json({ conversations: Array.from(map.values()) });
};

exports.thread = async (req, res) => {
  const otherId = req.params.userId;
  const cid = conversationId(req.user._id, otherId);
  const { skip, limit, page } = paginate(req.query, req.query.page, req.query.limit || 50);

  await Message.updateMany(
    { conversationId: cid, receiver: req.user._id, isRead: false },
    { isRead: true, readAt: new Date() }
  );

  const [messages, total] = await Promise.all([
    Message.find({ conversationId: cid })
      .populate('sender', 'name avatar isOnline')
      .populate('receiver', 'name avatar isOnline')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Message.countDocuments({ conversationId: cid }),
  ]);

  const other = await User.findById(otherId).select('name avatar isOnline lastSeen');
  res.json({
    messages: messages.reverse(),
    total,
    page,
    pages: Math.ceil(total / limit) || 1,
    other,
  });
};
