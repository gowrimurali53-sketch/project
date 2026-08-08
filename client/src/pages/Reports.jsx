import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';

function formatDate(date) {
  return new Date(date).toLocaleDateString();
}

export default function Reports() {
  const [summary, setSummary] = useState(null);
  const [overdue, setOverdue] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getSummary(), api.getOverdue()])
      .then(([summaryData, overdueData]) => {
        setSummary(summaryData);
        setOverdue(overdueData);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <div className="card text-red-700">{error}</div>;
  }

  if (!summary) {
    return <div className="card animate-pulse text-slate-400">Loading reports...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Reports</h2>
        <p className="text-sm text-slate-500">Library statistics and overdue tracking</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="stat-card">
          <p className="text-sm text-slate-500">Inventory Utilization</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {summary.totalCopies > 0
              ? Math.round(((summary.totalCopies - summary.availableCopies) / summary.totalCopies) * 100)
              : 0}
            %
          </p>
          <p className="text-xs text-slate-400">
            {summary.totalCopies - summary.availableCopies} of {summary.totalCopies} copies borrowed
          </p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-slate-500">Fines Collected</p>
          <p className="mt-1 text-2xl font-bold text-green-600">${summary.totalFinesCollected.toFixed(2)}</p>
        </div>
        <div className="stat-card">
          <p className="text-sm text-slate-500">Projected Overdue Fines</p>
          <p className="mt-1 text-2xl font-bold text-red-600">${summary.projectedFines.toFixed(2)}</p>
          <p className="text-xs text-slate-400">{summary.overdueBorrows} overdue items</p>
        </div>
      </div>

      <div className="card">
        <h3 className="mb-4 font-semibold text-slate-900">Books by Category</h3>
        {summary.categoryBreakdown.length === 0 ? (
          <p className="text-sm text-slate-400">No data available</p>
        ) : (
          <div className="space-y-3">
            {summary.categoryBreakdown.map((cat) => (
              <div key={cat._id} className="flex items-center justify-between">
                <span className="text-sm text-slate-700">{cat._id || 'Uncategorized'}</span>
                <div className="flex items-center gap-4 text-sm">
                  <span className="text-slate-500">{cat.count} titles</span>
                  <span className="font-medium text-slate-900">{cat.copies} copies</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card overflow-x-auto p-0">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="font-semibold text-slate-900">Overdue Books</h3>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-4 py-3">Book</th>
              <th className="px-4 py-3">Member</th>
              <th className="px-4 py-3">Due Date</th>
              <th className="px-4 py-3">Days Overdue</th>
              <th className="px-4 py-3">Projected Fine</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {overdue.map((record) => (
              <tr key={record._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">{record.book?.title}</td>
                <td className="px-4 py-3 text-slate-600">{record.member?.name}</td>
                <td className="px-4 py-3 text-red-600">{formatDate(record.dueDate)}</td>
                <td className="px-4 py-3 font-medium text-red-600">{record.daysOverdue}</td>
                <td className="px-4 py-3 font-medium text-red-600">${record.projectedFine.toFixed(2)}</td>
                <td className="px-4 py-3">
                  <StatusBadge status="overdue" />
                </td>
              </tr>
            ))}
            {overdue.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-green-600">
                  No overdue books — great job!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
