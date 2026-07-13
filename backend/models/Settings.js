const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    siteName: { type: String, default: 'BookShare Portal' },
    logo: { type: String, default: '' },
    banner: { type: String, default: '' },
    contactEmail: { type: String, default: 'support@bookshare.edu' },
    contactPhone: { type: String, default: '' },
    terms: { type: String, default: 'Terms and conditions for the Book Sharing Portal.' },
    privacy: { type: String, default: 'Privacy policy for the Book Sharing Portal.' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
