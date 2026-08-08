import { useEffect, useMemo, useState } from 'react';
import { api } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';

function formatDate(date) {
  if (!date) return '-';
  return new Date(date).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function UserHistory() {
  const [records, setRecords] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchHistory() {
      try {
        const data = await api.getMyBorrows();
        setRecords(data);
        setError('');
      } catch (err) {
        setError(err.message || 'Failed to fetch borrow history');
      } finally {
        setLoading(false);
      }
    }
    fetchHistory();
  }, []);

  const filteredRecords = useMemo(() => {
    if (statusFilter === 'all') return records;
    return records.filter((r) => r.status === statusFilter);
  }, [records, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">My Borrow History</h2>
          <p className="text-sm text-slate-500">Track all your past and currently borrowed books</p>
        </div>

        {/* Filter Buttons */}
        <div className="flex rounded-lg bg-slate-200/70 p-1 shrink-0">
          {['all', 'borrowed', 'overdue', 'returned'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition ${
                statusFilter === status
                  ? 'bg-white text-library-600 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card animate-pulse text-slate-400">Loading history...</div>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Book Title</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Borrow Date</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Return Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Fine</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredRecords.map((record) => (
                <tr key={record._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {record.book?.title || 'Unknown Book'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {record.book?.author || 'N/A'}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDate(record.borrowDate)}
                  </td>
                  <td className="px-4 py-3 text-slate-600 font-medium">
                    {formatDate(record.dueDate)}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {formatDate(record.returnDate)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={record.status} />
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-700">
                    {record.fineAmount && record.fineAmount > 0 ? (
                      <span className="text-red-600">${record.fineAmount.toFixed(2)}</span>
                    ) : (
                      <span className="text-slate-400">$0.00</span>
                    )}
                  </td>
                </tr>
              ))}
              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                    No borrow records found for "{statusFilter}".
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
