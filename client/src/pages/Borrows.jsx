import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';
import Modal from '../components/Modal.jsx';

function formatDate(date) {
  return new Date(date).toLocaleDateString();
}

export default function Borrows() {
  const [records, setRecords] = useState([]);
  const [books, setBooks] = useState([]);
  const [members, setMembers] = useState([]);
  const [filter, setFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ bookId: '', memberId: '' });
  const [error, setError] = useState('');

  async function loadData() {
    try {
      const [borrowData, bookData, memberData] = await Promise.all([
        api.getBorrows(filter || undefined),
        api.getBooks(),
        api.getMembers(),
      ]);
      setRecords(borrowData);
      setBooks(bookData.filter((b) => b.availableCopies > 0));
      setMembers(memberData.filter((m) => m.active));
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, [filter]);

  async function handleIssue(e) {
    e.preventDefault();
    try {
      await api.createBorrow(form);
      setModalOpen(false);
      setForm({ bookId: '', memberId: '' });
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleReturn(id) {
    if (!confirm('Mark this book as returned?')) return;
    try {
      const result = await api.returnBook(id);
      if (result.fineAmount > 0) {
        alert(`Book returned. Fine charged: $${result.fineAmount.toFixed(2)}`);
      }
      loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Borrowing Records</h2>
          <p className="text-sm text-slate-500">Issue books, track due dates, and process returns</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          + Issue Book
        </button>
      </div>

      <div className="flex gap-2">
        {['', 'borrowed', 'overdue', 'returned'].map((status) => (
          <button
            key={status || 'all'}
            onClick={() => setFilter(status)}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
              filter === status
                ? 'bg-library-600 text-white'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {status || 'All'}
          </button>
        ))}
      </div>

      {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Book</th>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Borrowed</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3">Returned</th>
              <th className="px-4 py-3">Fine</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {records.map((record) => (
              <tr key={record._id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <p className="font-medium text-slate-900">{record.book?.title}</p>
                  <p className="text-xs text-slate-400">{record.book?.author}</p>
                </td>
                <td className="px-4 py-3 text-slate-600">{record.member?.name}</td>
                <td className="px-4 py-3 text-slate-500">{formatDate(record.borrowDate)}</td>
                <td className={`px-4 py-3 ${record.status === 'overdue' ? 'font-medium text-red-600' : 'text-slate-600'}`}>
                  {formatDate(record.dueDate)}
                </td>
                <td className="px-4 py-3 text-slate-500">
                  {record.returnDate ? formatDate(record.returnDate) : '—'}
                </td>
                <td className="px-4 py-3">
                  {record.fineAmount > 0 ? (
                    <span className="font-medium text-red-600">${record.fineAmount.toFixed(2)}</span>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={record.status} />
                </td>
                <td className="px-4 py-3">
                  {record.status !== 'returned' && (
                    <button onClick={() => handleReturn(record._id)} className="text-library-600 hover:underline">
                      Return
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {records.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-8 text-center text-slate-400">
                  No borrow records found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={modalOpen} title="Issue Book" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleIssue} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Book</label>
            <select
              required
              className="input-field"
              value={form.bookId}
              onChange={(e) => setForm({ ...form, bookId: e.target.value })}
            >
              <option value="">Select a book</option>
              {books.map((book) => (
                <option key={book._id} value={book._id}>
                  {book.title} ({book.availableCopies} available)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Member</label>
            <select
              required
              className="input-field"
              value={form.memberId}
              onChange={(e) => setForm({ ...form, memberId: e.target.value })}
            >
              <option value="">Select a member</option>
              {members.map((member) => (
                <option key={member._id} value={member._id}>
                  {member.name} ({member.email})
                </option>
              ))}
            </select>
          </div>
          <p className="text-xs text-slate-500">Due date is automatically set to 14 days from today.</p>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Issue Book
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
