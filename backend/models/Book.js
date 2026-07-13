const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    publication: { type: String, default: '' },
    isbn: { type: String, default: '' },
    description: { type: String, default: '' },
    condition: {
      type: String,
      enum: ['New', 'Like New', 'Good', 'Fair', 'Poor'],
      default: 'Good',
    },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    images: [{ type: String }],
    availability: {
      type: String,
      enum: ['Available', 'Borrowed', 'Exchanging', 'Unavailable'],
      default: 'Available',
    },
    college: { type: String, default: '' },
    requestCount: { type: Number, default: 0 },
    isHidden: { type: Boolean, default: false },
    isApproved: { type: Boolean, default: true },
    averageRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

bookSchema.index({ title: 'text', author: 'text', description: 'text' });

module.exports = mongoose.model('Book', bookSchema);
