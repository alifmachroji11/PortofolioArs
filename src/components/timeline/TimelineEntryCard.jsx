// TimelineEntryCard.jsx
//
// One read-only card per weekly entry on /timeline. Unlike Jejak's
// DraftCard, entries here aren't editable in place — the brief only asks
// for editing at the *compiled narrative* stage (/result), not per-entry —
// so this card just displays the entry plus a checkbox for selecting it
// for compilation.

import Card from '../ui/Card'
import { useTimeline } from '../../state/TimelineContext'

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function TimelineEntryCard({ entry }) {
  const { state, dispatch } = useTimeline()
  const isSelected = state.selectedEntryIds.includes(entry.id)

  function handleToggle() {
    dispatch({ type: 'TOGGLE_ENTRY_SELECTION', id: entry.id })
  }

  return (
    <Card className={`flex gap-4 transition-colors duration-150 ${isSelected ? 'border-clay' : ''}`}>
      <label className="flex shrink-0 items-start pt-1">
        <input
          type="checkbox"
          checked={isSelected}
          onChange={handleToggle}
          className="h-4 w-4 accent-clay"
          aria-label={`Pilih entri ${formatDate(entry.createdAt)} untuk compile`}
        />
      </label>

      {entry.imageDataUrl && (
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-control bg-surface-muted">
          <img src={entry.imageDataUrl} alt="" className="h-full w-full object-cover" />
        </div>
      )}

      <div className="flex flex-1 flex-col gap-1.5">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-faint">
          {formatDate(entry.createdAt)}
        </p>
        <p className="text-sm text-ink">
          <span className="font-medium">Dikerjakan:</span> {entry.whatWasDone}
        </p>
        <p className="text-sm text-ink-soft">
          <span className="font-medium text-ink">Tantangan:</span> {entry.mainChallenge}
        </p>
      </div>
    </Card>
  )
}
