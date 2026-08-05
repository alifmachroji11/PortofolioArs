// ResultPage.jsx (`/result`) — the compiled case-study draft: editable
// title + narrative, plus export to Markdown/JSON. This is the one place
// in the "Portofolio Berjalan" tool where text is directly editable,
// mirroring the brief: the compile step gives a starting draft, not a
// finished document.

import { Link } from 'react-router-dom'
import AppShell from '../components/AppShell'
import Card from '../components/ui/Card'
import Tag from '../components/ui/Tag'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import { useTimeline } from '../state/TimelineContext'
import { downloadCompileDraftAsMarkdown, downloadCompileDraftAsJson } from '../services/exportTimeline'

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function ResultPage() {
  const { state, dispatch } = useTimeline()
  const { compileDraft } = state

  if (!compileDraft) {
    return (
      <AppShell>
        <EmptyState
          title="Belum ada draf studi kasus"
          description="Pilih beberapa entri di linimasa dan compile jadi draf narasi terlebih dahulu."
          action={
            <Link to="/timeline">
              <Button>Kembali ke linimasa</Button>
            </Link>
          }
        />
      </AppShell>
    )
  }

  const sourceEntries = compileDraft.sourceEntryIds
    .map((id) => state.entries.find((entry) => entry.id === id))
    .filter(Boolean)

  function handleTitleChange(event) {
    dispatch({ type: 'UPDATE_COMPILE_DRAFT', changes: { title: event.target.value } })
  }

  function handleNarrativeChange(event) {
    dispatch({ type: 'UPDATE_COMPILE_DRAFT', changes: { narrative: event.target.value } })
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl text-ink">Draf studi kasus</h1>
            <p className="mt-1 text-sm text-ink-soft">Sunting bebas sebelum diekspor.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => downloadCompileDraftAsMarkdown(compileDraft)}>
              Ekspor Markdown
            </Button>
            <Button variant="secondary" onClick={() => downloadCompileDraftAsJson(compileDraft)}>
              Ekspor JSON
            </Button>
          </div>
        </div>

        <Card className="flex flex-col gap-3">
          <input
            value={compileDraft.title}
            onChange={handleTitleChange}
            className="font-display border-none bg-transparent text-xl text-ink outline-none focus-visible:ring-1 focus-visible:ring-clay"
          />
          <textarea
            value={compileDraft.narrative}
            onChange={handleNarrativeChange}
            rows={14}
            className="w-full resize-y rounded-control border border-border bg-paper px-3 py-2 text-sm leading-relaxed text-ink-soft outline-none focus-visible:ring-1 focus-visible:ring-clay"
          />
        </Card>

        <div>
          <p className="mb-2 text-xs font-medium uppercase tracking-wide text-ink-faint">
            Disusun dari
          </p>
          <div className="flex flex-wrap gap-1.5">
            {sourceEntries.map((entry) => (
              <Tag key={entry.id}>{formatDate(entry.createdAt)}</Tag>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  )
}
