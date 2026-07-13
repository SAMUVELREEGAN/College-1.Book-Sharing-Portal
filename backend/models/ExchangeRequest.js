const mongoose = require('mongoose');

const exchangeRequestSchema = new mongoose.Schema(
  {
    requestedBook: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    offeredBook: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, default: '' },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled', 'Disputed'],
      default: 'Pending',
    },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ExchangeRequest', exchangeRequestSchema);
