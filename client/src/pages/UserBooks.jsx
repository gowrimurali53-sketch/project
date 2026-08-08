import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';
import SearchBar from '../components/SearchBar.jsx';
import Modal from '../components/Modal.jsx';

export default function UserBooks() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBook, setSelectedBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadBooks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.getBooks(search);
      setBooks(data);
      setError('');
    } catch (err) {
      setError(err.message || 'Failed to load books catalog');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(loadBooks, 250);
    return () => clearTimeout(timer);
  }, [loadBooks]);

  // Extract unique categories for filter
  const categories = useMemo(() => {
    const set = new Set(books.map((b) => b.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [books]);

  // Filter by category
  const filteredBooks = useMemo(() => {
    if (selectedCategory === 'All') return books;
    return books.filter((b) => b.category === selectedCategory);
  }, [books, selectedCategory]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Available Books</h2>
        <p className="text-sm text-slate-500">
          Browse the library catalog, search by title, author, category or ISBN
        </p>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex-1">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by title, author, category, ISBN..."
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label className="text-xs font-medium text-slate-500">Category:</label>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm focus:border-library-500 focus:outline-none focus:ring-2 focus:ring-library-500"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card animate-pulse text-slate-400">Loading catalog...</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredBooks.map((book) => {
            const isAvailable = book.availableCopies > 0;
            return (
              <div
                key={book._id}
                className="card flex flex-col justify-between hover:shadow-md transition cursor-pointer border-slate-200"
                onClick={() => setSelectedBook(book)}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-block rounded-md bg-library-50 px-2 py-0.5 text-xs font-semibold text-library-700">
                      {book.category || 'General'}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        isAvailable
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {isAvailable ? 'Available' : 'Out of Stock'}
                    </span>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-slate-900 line-clamp-2">
                    {book.title}
                  </h3>
                  <p className="mt-1 text-sm font-medium text-slate-600">by {book.author}</p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500 space-y-1">
                  <div className="flex justify-between">
                    <span>ISBN:</span>
                    <span className="font-mono text-slate-700">{book.isbn}</span>
                  </div>
                  {book.publishedYear && (
                    <div className="flex justify-between">
                      <span>Published Year:</span>
                      <span className="text-slate-700">{book.publishedYear}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Copies Available:</span>
                    <span className={`font-semibold ${isAvailable ? 'text-green-700' : 'text-red-600'}`}>
                      {book.availableCopies} of {book.totalCopies}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {filteredBooks.length === 0 && (
            <div className="sm:col-span-2 lg:col-span-3 card py-12 text-center text-slate-400">
              No books found matching your criteria.
            </div>
          )}
        </div>
      )}

      {/* Book Details Modal */}
      <Modal
        open={Boolean(selectedBook)}
        title="Book Details"
        onClose={() => setSelectedBook(null)}
      >
        {selectedBook && (
          <div className="space-y-4 text-sm">
            <div>
              <span className="rounded bg-library-50 px-2 py-1 text-xs font-semibold text-library-700">
                {selectedBook.category || 'General'}
              </span>
              <h3 className="mt-2 text-xl font-bold text-slate-900">{selectedBook.title}</h3>
              <p className="text-base text-slate-600">Author: <span className="font-semibold text-slate-800">{selectedBook.author}</span></p>
            </div>

            <div className="rounded-lg bg-slate-50 p-4 space-y-2 border border-slate-100">
              <div className="flex justify-between">
                <span className="text-slate-500">ISBN Number:</span>
                <span className="font-mono font-medium text-slate-800">{selectedBook.isbn}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Published Year:</span>
                <span className="font-medium text-slate-800">{selectedBook.publishedYear || 'N/A'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Available Copies:</span>
                <span className={`font-bold ${selectedBook.availableCopies > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {selectedBook.availableCopies} / {selectedBook.totalCopies}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Availability Status:</span>
                <span className={`font-semibold ${selectedBook.availableCopies > 0 ? 'text-green-700' : 'text-red-700'}`}>
                  {selectedBook.availableCopies > 0 ? 'Available for Checkout' : 'Currently Unavailable'}
                </span>
              </div>
            </div>

            <div className="text-xs text-slate-400 italic">
              Note: To borrow or reserve this book, please visit the library desk or contact the administrator.
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSelectedBook(null)}
                className="btn-secondary"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
