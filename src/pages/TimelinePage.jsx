// TimelinePage.jsx — the home page of the "Portofolio Berjalan" tool
// (`/timeline`). Shows every weekly entry in chronological order as a
// connected vertical timeline, lets the user add a new entry, and lets
// them check off entries to send to /compile.

import { Link } from 'react-router-dom'
import AppShell from '../components/AppShell'
import TimelineEntryCard from '../components/timeline/TimelineEntryCard'
import Button from '../components/ui/Button'
import { useTimeline } from '../state/TimelineContext'

export default function TimelinePage() {
  const { state } = useTimeline()
  const { entries, selectedEntryIds } = state

  // Oldest first — as new entries get added they land at the bottom,
  // which is what makes the log feel like it's genuinely accumulating.
  const sortedEntries = [...entries].sort((a, b) => a.createdAt - b.createdAt)
  const selectedCount = selectedEntryIds.length

  return (
    <AppShell>
      <div className="flex flex-col gap-6 pb-20">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-2xl text-ink">Linimasa aktivitas</h1>
          <p className="text-sm text-ink-soft">
            Catatan mingguan kamu, tersusun kronologis. Centang beberapa entri untuk
            disusun jadi satu draf studi kasus.
          </p>
        </div>

        <Link to="/add-entry" className="self-start">
          <Button>+ Tambah entri mingguan</Button>
        </Link>

        <ol className="flex flex-col gap-6 border-l-2 border-border pl-6">
          {sortedEntries.map((entry) => (
            <li key={entry.id} className="relative">
              <span
                className="absolute -left-[1.9rem] top-6 h-3 w-3 rounded-full bg-clay ring-4 ring-paper"
                aria-hidden="true"
              />
              <TimelineEntryCard entry={entry} />
            </li>
          ))}
        </ol>

        {selectedCount > 0 && (
          <div className="fixed inset-x-0 bottom-0 border-t border-border bg-surface/95 px-4 py-3 backdrop-blur-sm sm:px-8">
            <div className="mx-auto flex max-w-2xl items-center justify-between">
              <p className="text-sm text-ink-soft">{selectedCount} entri dipilih</p>
              <Link to="/compile">
                <Button>Compile →</Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}
