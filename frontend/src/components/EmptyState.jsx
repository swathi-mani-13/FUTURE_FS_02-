export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="state-box">
      {Icon && <Icon size={28} strokeWidth={1.5} aria-hidden="true" />}
      <h2 className="state-title">{title}</h2>
      {description && <p style={{ maxWidth: '40ch' }}>{description}</p>}
      {action && <div style={{ marginTop: '0.5rem' }}>{action}</div>}
    </div>
  );
}
