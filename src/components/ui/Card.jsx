// Card.jsx — the shared surface component: soft border, generous radius,
// no heavy shadow (keeps the "calm paper" mood instead of looking like a
// floating panel).

export default function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-card border border-border bg-surface p-5 ${className}`}
    >
      {children}
    </div>
  )
}
