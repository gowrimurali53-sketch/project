import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import StatusBadge from '../components/StatusBadge.jsx';

function StatCard({ label, value, sub, accent }) {
  return (
    <div className="stat-card">
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</p>
      <p className={`mt-2 text-3xl font-bold ${accent || 'text-slate-900'}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

function formatDate(date) {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export default function UserDashboard() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const data = await api.getUserSummary();
        setSummary(data);
        setError('');
      } catch (err) {
        setError(err.message || 'Failed to load user summary');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return <div className="card animate-pulse text-slate-400">Loading dashboard...</div>;
  }

  if (error) {
    return (
      <div className="card border-red-200 bg-red-50 text-red-700">
        <p className="font-medium">Could not load dashboard</p>
        <p className="mt-1 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-xl border border-library-100 bg-gradient-to-r from-library-900 to-library-700 p-6 text-white shadow-sm">
        <h2 className="text-2xl font-bold tracking-tight">
          Welcome back, {user?.name || 'Reader'}! 👋
        </h2>
        <p className="mt-1 text-sm text-library-100">
          Here is an overview of your borrowed books and library availability.
        </p>
      </div>

      {/* Stat Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total Borrowed"
          value={summary?.totalBorrowed ?? 0}
          sub="Lifetime books borrowed"
          accent="text-library-600"
        />
        <StatCard
          label="Currently Borrowed"
          value={summary?.currentlyBorrowed ?? 0}
          sub="Books in your possession"
          accent="text-blue-600"
        />
        <StatCard
          label="Available Books"
          value={summary?.availableBooks ?? 0}
          sub="Copies available in library"
          accent="text-green-600"
        />
        <StatCard
          label="Overdue Books"
          value={summary?.overdueCount ?? 0}
          sub={summary?.overdueCount > 0 ? 'Action required!' : 'No overdue items'}
          accent={summary?.overdueCount > 0 ? 'text-red-600' : 'text-slate-700'}
        />
      </div>

      {/* Recent Activity & Quick Navigation */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Activity */}
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Recent Activity</h3>
            <Link to="/user/history" className="text-sm font-medium text-library-600 hover:underline">
              View full history →
            </Link>
          </div>

          {!summary?.recentActivity || summary.recentActivity.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
              You haven't borrowed any books yet. Explore available books to get started!
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {summary.recentActivity.map((record) => (
                <li key={record._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      {record.book?.title || 'Unknown Book'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {record.book?.author ? `By ${record.book.author} · ` : ''}
                      Borrowed on {formatDate(record.borrowDate)} · Due {formatDate(record.dueDate)}
                    </p>
                  </div>
                  <StatusBadge status={record.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Quick Links / User Actions */}
        <div className="card space-y-4">
          <h3 className="font-semibold text-slate-900">Quick Actions</h3>

          <div className="space-y-3">
            <Link
              to="/user/books"
              className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-library-50 text-library-600">
                  📚
                </span>
                <span>Browse Library Catalog</span>
              </div>
              <span className="text-xs text-slate-400">→</span>
            </Link>

            <Link
              to="/user/history"
              className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-library-50 text-library-600">
                  📋
                </span>
                <span>My Borrow History</span>
              </div>
              <span className="text-xs text-slate-400">→</span>
            </Link>

            <Link
              to="/user/profile"
              className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm font-medium text-slate-800 transition hover:bg-slate-50"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-library-50 text-library-600">
                  👤
                </span>
                <span>Profile & Password</span>
              </div>
              <span className="text-xs text-slate-400">→</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
