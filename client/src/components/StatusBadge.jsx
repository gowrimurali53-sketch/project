export default function StatusBadge({ status }) {
  const styles = {
    borrowed: 'bg-blue-100 text-blue-800',
    overdue: 'bg-red-100 text-red-800',
    returned: 'bg-green-100 text-green-800',
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-slate-100 text-slate-600',
  };

  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${styles[status] || 'bg-slate-100 text-slate-600'}`}>
      {status}
    </span>
  );
}
