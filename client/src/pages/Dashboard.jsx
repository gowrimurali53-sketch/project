import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import StatusBadge from '../components/StatusBadge.jsx';

function StatCard({ label, value, sub, accent }) {
  return (
    <div className="stat-card">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${accent || 'text-slate-900'}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-slate-400">{sub}</p>}
    </div>
  );
}

function formatDate(date) {
  return new Date(date).toLocaleDateString();
}

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.getSummary(), api.getRecentBorrows()])
      .then(([summaryData, recentData]) => {
        setSummary(summaryData);
        setRecent(recentData);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return (
      <div className="card border-red-200 bg-red-50 text-red-700">
        <p className="font-medium">Could not load dashboard</p>
        <p className="mt-1 text-sm">{error}</p>
        <p className="mt-2 text-sm">Make sure MongoDB and the API server are running.</p>
      </div>
    );
  }

  if (!summary) {
    return <div className="card animate-pulse text-slate-400">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-sm text-slate-500">Overview of your library at a glance</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Books" value={summary.totalBooks} sub={`${summary.totalCopies} copies`} />
        <StatCard label="Members" value={summary.totalMembers} sub={`${summary.activeMembers} active`} />
        <StatCard label="Active Borrows" value={summary.activeBorrows} accent="text-library-600" />
        <StatCard
          label="Overdue"
          value={summary.overdueBorrows}
          sub={`$${summary.projectedFines} projected fines`}
          accent={summary.overdueBorrows > 0 ? 'text-red-600' : 'text-green-600'}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900">Recent Borrows</h3>
            <Link to="/borrows" className="text-sm text-library-600 hover:underline">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-slate-400">No borrow records yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.slice(0, 5).map((record) => (
                <li key={record._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{record.book?.title}</p>
                    <p className="text-xs text-slate-500">
                      {record.member?.name} · Due {formatDate(record.dueDate)}
                    </p>
                  </div>
                  <StatusBadge status={record.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <h3 className="mb-4 font-semibold text-slate-900">Quick Actions</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Link to="/books" className="btn-primary text-center">
              Manage Books
            </Link>
            <Link to="/members" className="btn-secondary text-center">
              Register Member
            </Link>
            <Link to="/borrows" className="btn-secondary text-center">
              Issue / Return
            </Link>
            <Link to="/reports" className="btn-secondary text-center">
              View Reports
            </Link>
          </div>

          <div className="mt-6 rounded-lg bg-library-50 p-4">
            <p className="text-sm font-medium text-library-900">Fines collected</p>
            <p className="text-2xl font-bold text-library-700">${summary.totalFinesCollected.toFixed(2)}</p>
            <p className="mt-1 text-xs text-library-600">
              {summary.availableCopies} of {summary.totalCopies} copies available
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
