import express from 'express';
import Book from '../models/Book.js';
import Member from '../models/Member.js';
import BorrowRecord from '../models/BorrowRecord.js';
import { calculateFine } from '../utils/fines.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
const finePerDay = Number(process.env.FINE_PER_DAY || 1);

router.use(authenticate, authorize('admin'));

router.get('/summary', async (req, res, next) => {
  try {
    const [totalBooks, totalMembers, activeMembers, activeBorrows, overdueBorrows, returnedRecords] =
      await Promise.all([
        Book.countDocuments(),
        Member.countDocuments(),
        Member.countDocuments({ active: true }),
        BorrowRecord.countDocuments({ status: { $in: ['borrowed', 'overdue'] } }),
        BorrowRecord.countDocuments({ status: 'overdue' }),
        BorrowRecord.find({ status: 'returned' }),
      ]);

    const inventory = await Book.aggregate([
      {
        $group: {
          _id: null,
          totalCopies: { $sum: '$totalCopies' },
          availableCopies: { $sum: '$availableCopies' },
        },
      },
    ]);

    const totalFinesCollected = returnedRecords.reduce((sum, r) => sum + (r.fineAmount || 0), 0);

    const overdueRecords = await BorrowRecord.find({ status: 'overdue' });
    const projectedFines = overdueRecords.reduce(
      (sum, r) => sum + calculateFine(r.dueDate, null, finePerDay),
      0
    );

    const categoryBreakdown = await Book.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, copies: { $sum: '$totalCopies' } } },
      { $sort: { count: -1 } },
    ]);

    res.json({
      totalBooks,
      totalMembers,
      activeMembers,
      activeBorrows,
      overdueBorrows,
      totalCopies: inventory[0]?.totalCopies ?? 0,
      availableCopies: inventory[0]?.availableCopies ?? 0,
      totalFinesCollected: Number(totalFinesCollected.toFixed(2)),
      projectedFines: Number(projectedFines.toFixed(2)),
      categoryBreakdown,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/recent-borrows', async (req, res, next) => {
  try {
    const records = await BorrowRecord.find()
      .populate('book', 'title author')
      .populate('member', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json(records);
  } catch (error) {
    next(error);
  }
});

export default router;
