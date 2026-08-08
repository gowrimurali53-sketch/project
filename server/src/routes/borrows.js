import express from 'express';
import Book from '../models/Book.js';
import Member from '../models/Member.js';
import BorrowRecord from '../models/BorrowRecord.js';
import { addDays, calculateFine, isOverdue } from '../utils/fines.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
const borrowDays = Number(process.env.BORROW_DAYS || 14);
const finePerDay = Number(process.env.FINE_PER_DAY || 1);

async function refreshOverdueStatus() {
  const now = new Date();
  await BorrowRecord.updateMany(
    { status: 'borrowed', dueDate: { $lt: now } },
    { $set: { status: 'overdue' } }
  );
}

router.get('/my', authenticate, async (req, res, next) => {
  try {
    await refreshOverdueStatus();

    const memberId = req.user.member;
    if (!memberId) {
      return res.json([]);
    }

    const records = await BorrowRecord.find({ member: memberId })
      .populate('book', 'title author isbn category publishedYear totalCopies availableCopies')
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (error) {
    next(error);
  }
});

router.get('/my-summary', authenticate, async (req, res, next) => {
  try {
    await refreshOverdueStatus();

    const inventory = await Book.aggregate([
      {
        $group: {
          _id: null,
          availableCopies: { $sum: '$availableCopies' },
        },
      },
    ]);
    const availableBooks = inventory[0]?.availableCopies ?? 0;

    const memberId = req.user.member;
    if (!memberId) {
      return res.json({
        totalBorrowed: 0,
        currentlyBorrowed: 0,
        availableBooks,
        overdueCount: 0,
        recentActivity: [],
      });
    }

    const [allRecords, overdueCount, currentlyBorrowed] = await Promise.all([
      BorrowRecord.find({ member: memberId })
        .populate('book', 'title author isbn category')
        .sort({ createdAt: -1 }),
      BorrowRecord.countDocuments({ member: memberId, status: 'overdue' }),
      BorrowRecord.countDocuments({ member: memberId, status: { $in: ['borrowed', 'overdue'] } }),
    ]);

    res.json({
      totalBorrowed: allRecords.length,
      currentlyBorrowed,
      availableBooks,
      overdueCount,
      recentActivity: allRecords.slice(0, 5),
    });
  } catch (error) {
    next(error);
  }
});

router.use(authenticate, authorize('admin'));

router.get('/', async (req, res, next) => {
  try {
    await refreshOverdueStatus();

    const { status } = req.query;
    const filter = status ? { status } : {};

    const records = await BorrowRecord.find(filter)
      .populate('book', 'title author isbn')
      .populate('member', 'name email')
      .sort({ createdAt: -1 });

    res.json(records);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { bookId, memberId } = req.body;

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    if (book.availableCopies < 1) {
      return res.status(400).json({ message: 'No copies available for this book' });
    }

    const member = await Member.findById(memberId);
    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }
    if (!member.active) {
      return res.status(400).json({ message: 'Member account is inactive' });
    }

    const borrowDate = new Date();
    const dueDate = addDays(borrowDate, borrowDays);

    const record = await BorrowRecord.create({
      book: book._id,
      member: member._id,
      borrowDate,
      dueDate,
      status: 'borrowed',
    });

    book.availableCopies -= 1;
    await book.save();

    const populated = await BorrowRecord.findById(record._id)
      .populate('book', 'title author isbn')
      .populate('member', 'name email');

    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
});

router.put('/:id/return', async (req, res, next) => {
  try {
    const record = await BorrowRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: 'Borrow record not found' });
    }
    if (record.status === 'returned') {
      return res.status(400).json({ message: 'Book already returned' });
    }

    const returnDate = new Date();
    const fineAmount = calculateFine(record.dueDate, returnDate, finePerDay);

    record.returnDate = returnDate;
    record.fineAmount = fineAmount;
    record.status = 'returned';
    await record.save();

    const book = await Book.findById(record.book);
    if (book) {
      book.availableCopies = Math.min(book.availableCopies + 1, book.totalCopies);
      await book.save();
    }

    const populated = await BorrowRecord.findById(record._id)
      .populate('book', 'title author isbn')
      .populate('member', 'name email');

    res.json(populated);
  } catch (error) {
    next(error);
  }
});

router.get('/overdue', async (req, res, next) => {
  try {
    await refreshOverdueStatus();

    const records = await BorrowRecord.find({ status: 'overdue' })
      .populate('book', 'title author isbn')
      .populate('member', 'name email phone')
      .sort({ dueDate: 1 });

    const withProjectedFines = records.map((record) => ({
      ...record.toObject(),
      projectedFine: calculateFine(record.dueDate, null, finePerDay),
      daysOverdue: Math.ceil((Date.now() - new Date(record.dueDate)) / (24 * 60 * 60 * 1000)),
    }));

    res.json(withProjectedFines);
  } catch (error) {
    next(error);
  }
});

export { isOverdue };
export default router;
