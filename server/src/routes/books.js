import express from 'express';
import Book from '../models/Book.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, async (req, res, next) => {
  try {
    const { q } = req.query;
    let books;

    if (q && q.trim()) {
      const regex = new RegExp(q.trim(), 'i');
      books = await Book.find({
        $or: [{ title: regex }, { author: regex }, { isbn: regex }, { category: regex }],
      }).sort({ title: 1 });
    } else {
      books = await Book.find().sort({ title: 1 });
    }

    res.json(books);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json(book);
  } catch (error) {
    next(error);
  }
});

router.post('/', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const { isbn, title, author, category, publishedYear, totalCopies } = req.body;

    const copies = totalCopies ?? 1;
    const book = await Book.create({
      isbn,
      title,
      author,
      category,
      publishedYear,
      totalCopies: copies,
      availableCopies: copies,
    });

    res.status(201).json(book);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    const borrowed = book.totalCopies - book.availableCopies;
    const newTotal = req.body.totalCopies ?? book.totalCopies;

    if (newTotal < borrowed) {
      return res.status(400).json({
        message: `Cannot reduce total copies below ${borrowed} (currently borrowed)`,
      });
    }

    Object.assign(book, {
      isbn: req.body.isbn ?? book.isbn,
      title: req.body.title ?? book.title,
      author: req.body.author ?? book.author,
      category: req.body.category ?? book.category,
      publishedYear: req.body.publishedYear ?? book.publishedYear,
      totalCopies: newTotal,
      availableCopies: newTotal - borrowed,
    });

    await book.save();
    res.json(book);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', authenticate, authorize('admin'), async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book not found' });
    }

    if (book.availableCopies < book.totalCopies) {
      return res.status(400).json({ message: 'Cannot delete a book with active borrows' });
    }

    await book.deleteOne();
    res.json({ message: 'Book deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
