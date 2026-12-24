import { LoaderCircle } from 'lucide-react';

export function Loading({ label = 'Loading your workspace…' }) {
  return <div className="loading-state"><LoaderCircle size={22} className="spin" /><span>{label}</span></div>;
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return <div className="empty-state">{Icon && <span className="empty-icon"><Icon size={22} /></span>}<h3>{title}</h3><p>{description}</p>{action}</div>;
}

export function Alert({ children, tone = 'error' }) {
  if (!children) return null;
  return <div role="alert" className={`alert alert-${tone}`}>{children}</div>;
}

const statusClass = { Applied: 'status-blue', Assessment: 'status-violet', Interview: 'status-amber', Offered: 'status-green', Rejected: 'status-red' };
export function StatusBadge({ status }) {
  return <span className={`status-badge ${statusClass[status] || 'status-blue'}`}><span />{status}</span>;
}
