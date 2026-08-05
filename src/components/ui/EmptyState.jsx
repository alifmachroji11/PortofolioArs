// EmptyState.jsx — shown whenever a list has nothing in it yet. Per the
// design skill's guidance, empty states get the same care as the happy
// path: they should say what to do next, not just "no data".

export default function EmptyState({ title, description, action }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-card border border-dashed border-border px-6 py-14 text-center">
      <h3 className="font-display text-lg text-ink">{title}</h3>
      <p className="max-w-xs text-sm text-ink-soft">{description}</p>
      {action}
    </div>
  )
}
