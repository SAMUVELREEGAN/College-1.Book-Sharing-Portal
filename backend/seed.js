require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Book = require('./models/Book');
const Settings = require('./models/Settings');

const seed = async () => {
  await connectDB();
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Book.deleteMany({}),
    Settings.deleteMany({}),
  ]);

  const admin = await User.create({
    name: 'Portal Admin',
    email: 'admin@bookshare.edu',
    password: 'admin123',
    role: 'admin',
    college: 'Central College',
  });

  const alice = await User.create({
    name: 'Alice Sharma',
    email: 'alice@college.edu',
    password: 'user123',
    college: 'Central College',
    department: 'Computer Science',
    semester: '5',
    phone: '9876543210',
    about: 'Love sharing textbooks with juniors.',
  });

  const bob = await User.create({
    name: 'Bob Patel',
    email: 'bob@college.edu',
    password: 'user123',
    college: 'Central College',
    department: 'Electronics',
    semester: '3',
    phone: '9876501234',
  });

  const categories = await Category.insertMany([
    { name: 'Computer Science', description: 'Programming, algorithms, databases' },
    { name: 'Mathematics', description: 'Calculus, algebra, discrete math' },
    { name: 'Electronics', description: 'Circuits, signals, embedded systems' },
    { name: 'Literature', description: 'Novels, poetry, essays' },
    { name: 'Business', description: 'Management, economics, finance' },
  ]);

  await Book.insertMany([
    {
      title: 'Introduction to Algorithms',
      author: 'Cormen et al.',
      publication: 'MIT Press',
      isbn: '9780262033848',
      description: 'Classic algorithms textbook for CS students.',
      condition: 'Good',
      category: categories[0]._id,
      owner: alice._id,
      college: 'Central College',
      images: [],
      availability: 'Available',
    },
    {
      title: 'Clean Code',
      author: 'Robert C. Martin',
      publication: 'Prentice Hall',
      description: 'A handbook of agile software craftsmanship.',
      condition: 'Like New',
      category: categories[0]._id,
      owner: alice._id,
      college: 'Central College',
      images: [],
      availability: 'Available',
    },
    {
      title: 'Digital Design',
      author: 'Morris Mano',
      publication: 'Pearson',
      description: 'Fundamentals of digital logic and design.',
      condition: 'Fair',
      category: categories[2]._id,
      owner: bob._id,
      college: 'Central College',
      images: [],
      availability: 'Available',
    },
    {
      title: 'Linear Algebra and Its Applications',
      author: 'Gilbert Strang',
      description: 'Clear introduction to linear algebra concepts.',
      condition: 'Good',
      category: categories[1]._id,
      owner: bob._id,
      college: 'Central College',
      images: [],
      availability: 'Available',
    },
  ]);

  await Settings.create({
    siteName: 'BookShare Portal',
    contactEmail: 'support@bookshare.edu',
    terms: 'Share responsibly. Return books on time. Respect other students.',
    privacy: 'We store only the data needed to run the campus book exchange.',
  });

  console.log('Seed complete');
  console.log('Admin: admin@bookshare.edu / admin123');
  console.log('Users: alice@college.edu / user123 , bob@college.edu / user123');
  console.log(`Admin id: ${admin._id}`);
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
