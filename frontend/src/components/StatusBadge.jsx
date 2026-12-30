export function StatusBadge({ status }) {
  const normalized = (status || 'NEW').toUpperCase();

  const classMap = {
    NEW: 'badge-new',
    CONTACTED: 'badge-contacted',
    CONVERTED: 'badge-converted',
    COMPLETED: 'badge-converted',
    PENDING: 'badge-pending',
    OVERDUE: 'badge-overdue',
  };

  return (
    <span className={`badge ${classMap[normalized] || 'badge-pending'}`}>
      {normalized}
    </span>
  );
}
