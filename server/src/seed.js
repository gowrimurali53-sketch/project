import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config();
if (!process.env.MONGODB_URI) {
  dotenv.config({ path: path.resolve(__dirname, '../.env') });
}
import { connectDB } from './config/db.js';
import Book from './models/Book.js';
import Member from './models/Member.js';
import BorrowRecord from './models/BorrowRecord.js';
import User from './models/User.js';
import { addDays } from './utils/fines.js';

const books = [
  {
    isbn: '9780141439518',
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    category: 'Classic Fiction',
    publishedYear: 1813,
    totalCopies: 3,
    availableCopies: 3,
  },
  {
    isbn: '9780439708180',
    title: 'Harry Potter and the Sorcerer\'s Stone',
    author: 'J.K. Rowling',
    category: 'Fantasy',
    publishedYear: 1997,
    totalCopies: 5,
    availableCopies: 5,
  },
  {
    isbn: '9780061120084',
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    category: 'Classic Fiction',
    publishedYear: 1960,
    totalCopies: 2,
    availableCopies: 2,
  },
  {
    isbn: '9780743273565',
    title: 'The Great Gatsby',
    author: 'F. Scott Fitzgerald',
    category: 'Classic Fiction',
    publishedYear: 1925,
    totalCopies: 2,
    availableCopies: 2,
  },
  {
    isbn: '9780316769174',
    title: 'The Catcher in the Rye',
    author: 'J.D. Salinger',
    category: 'Classic Fiction',
    publishedYear: 1951,
    totalCopies: 1,
    availableCopies: 1,
  },
];

const members = [
  { name: 'Alice Johnson', email: 'alice@example.com', phone: '555-0101' },
  { name: 'Bob Smith', email: 'bob@example.com', phone: '555-0102' },
  { name: 'Carol Williams', email: 'carol@example.com', phone: '555-0103' },
];

async function seed() {
  await connectDB(process.env.MONGODB_URI);

  await Promise.all([
    Book.deleteMany({}),
    Member.deleteMany({}),
    BorrowRecord.deleteMany({}),
    User.deleteMany({}),
  ]);

  const createdBooks = await Book.insertMany(books);
  const createdMembers = await Member.insertMany(members);

  const borrowDays = Number(process.env.BORROW_DAYS || 14);

  const activeBorrow = await BorrowRecord.create({
    book: createdBooks[0]._id,
    member: createdMembers[0]._id,
    borrowDate: addDays(new Date(), -5),
    dueDate: addDays(new Date(), borrowDays - 5),
    status: 'borrowed',
  });

  createdBooks[0].availableCopies -= 1;
  await createdBooks[0].save();

  const overdueBorrow = await BorrowRecord.create({
    book: createdBooks[1]._id,
    member: createdMembers[1]._id,
    borrowDate: addDays(new Date(), -20),
    dueDate: addDays(new Date(), -6),
    status: 'overdue',
  });

  createdBooks[1].availableCopies -= 1;
  await createdBooks[1].save();

  const returnedBorrow = await BorrowRecord.create({
    book: createdBooks[2]._id,
    member: createdMembers[2]._id,
    borrowDate: addDays(new Date(), -30),
    dueDate: addDays(new Date(), -16),
    returnDate: addDays(new Date(), -14),
    fineAmount: 2.0,
    status: 'returned',
  });

  createdBooks[2].availableCopies -= 1;
  await createdBooks[2].save();

  await User.create({
    name: 'Library Admin',
    email: 'admin@library.com',
    password: 'admin123',
    role: 'admin',
  });

  const userAccounts = [
    { member: createdMembers[0], password: 'user123' },
    { member: createdMembers[1], password: 'user123' },
    { member: createdMembers[2], password: 'user123' },
  ];

  for (const { member, password } of userAccounts) {
    await User.create({
      name: member.name,
      email: member.email,
      password,
      role: 'user',
      phone: member.phone,
      member: member._id,
    });
  }

  console.log('Seed complete:');
  console.log(`  ${createdBooks.length} books`);
  console.log(`  ${createdMembers.length} members`);
  console.log(`  3 borrow records (active, overdue, returned)`);
  console.log(`  Active borrow id: ${activeBorrow._id}`);
  console.log('  Auth accounts:');
  console.log('    Admin: admin@library.com / admin123');
  console.log('    Users: alice@example.com, bob@example.com, carol@example.com / user123');

  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
