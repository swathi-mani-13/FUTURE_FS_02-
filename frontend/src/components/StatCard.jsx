export function StatCard({ label, value, icon: Icon, hint }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        {Icon && <Icon size={16} strokeWidth={1.75} aria-hidden="true" />}
      </div>
      <div className="stat-value">{value}</div>
      {hint && <span className="form-hint">{hint}</span>}
    </div>
  );
}
