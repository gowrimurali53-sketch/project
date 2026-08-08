import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';
import SearchBar from '../components/SearchBar.jsx';
import Modal from '../components/Modal.jsx';

const emptyForm = {
  isbn: '',
  title: '',
  author: '',
  category: 'General',
  publishedYear: '',
  totalCopies: 1,
};

export default function Books() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const loadBooks = useCallback(async () => {
    try {
      const data = await api.getBooks(search);
      setBooks(data);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(loadBooks, 300);
    return () => clearTimeout(timer);
  }, [loadBooks]);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(book) {
    setEditing(book);
    setForm({
      isbn: book.isbn,
      title: book.title,
      author: book.author,
      category: book.category,
      publishedYear: book.publishedYear || '',
      totalCopies: book.totalCopies,
    });
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const payload = {
      ...form,
      publishedYear: form.publishedYear ? Number(form.publishedYear) : undefined,
      totalCopies: Number(form.totalCopies),
    };

    try {
      if (editing) {
        await api.updateBook(editing._id, payload);
      } else {
        await api.createBook(payload);
      }
      setModalOpen(false);
      loadBooks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this book?')) return;
    try {
      await api.deleteBook(id);
      loadBooks();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Book Inventory</h2>
          <p className="text-sm text-slate-500">Search and manage your library catalog</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          + Add Book
        </button>
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search by title, author, ISBN..." />

      {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">ISBN</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Available</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {books.map((book) => (
              <tr key={book._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">{book.title}</td>
                <td className="px-4 py-3 text-slate-600">{book.author}</td>
                <td className="px-4 py-3 font-mono text-xs text-slate-500">{book.isbn}</td>
                <td className="px-4 py-3 text-slate-600">{book.category}</td>
                <td className="px-4 py-3">
                  <span className={book.availableCopies === 0 ? 'text-red-600 font-medium' : 'text-green-600'}>
                    {book.availableCopies}/{book.totalCopies}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(book)} className="text-library-600 hover:underline">
                      Edit
                    </button>
                    <button onClick={() => handleDelete(book._id)} className="text-red-600 hover:underline">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {books.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                  No books found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} title={editing ? 'Edit Book' : 'Add Book'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-slate-700">Title</label>
              <input required className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Author</label>
              <input required className="input-field" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">ISBN</label>
              <input required className="input-field" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Category</label>
              <input className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Published Year</label>
              <input type="number" className="input-field" value={form.publishedYear} onChange={(e) => setForm({ ...form, publishedYear: e.target.value })} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Total Copies</label>
              <input required type="number" min="1" className="input-field" value={form.totalCopies} onChange={(e) => setForm({ ...form, totalCopies: e.target.value })} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              {editing ? 'Save Changes' : 'Add Book'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
