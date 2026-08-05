// Tag.jsx — small pill used for file extension chips ("JPG", "PDF") and
// other short labels.

export default function Tag({ children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-full bg-surface-muted px-2.5 py-0.5 text-xs font-medium text-ink-soft ${className}`}
    >
      {children}
    </span>
  )
}
