// CompilePage.jsx (`/compile`) — a short confirmation step between
// selecting entries on /timeline and seeing the generated draft on
// /result: recaps which entries were picked, then triggers the actual
// compile logic (see services/compileNarrative.js) on demand.

import { Link, useNavigate } from 'react-router-dom'
import AppShell from '../components/AppShell'
import Card from '../components/ui/Card'
import Tag from '../components/ui/Tag'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import { useTimeline } from '../state/TimelineContext'
import { compileEntriesToNarrative } from '../services/compileNarrative'

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function CompilePage() {
  const { state, dispatch } = useTimeline()
  const navigate = useNavigate()

  const selectedEntries = state.entries
    .filter((entry) => state.selectedEntryIds.includes(entry.id))
    .sort((a, b) => a.createdAt - b.createdAt)

  if (selectedEntries.length === 0) {
    return (
      <AppShell>
        <EmptyState
          title="Belum ada entri yang dipilih"
          description="Kembali ke linimasa dan centang beberapa entri yang ingin digabung jadi studi kasus."
          action={
            <Link to="/timeline">
              <Button>Kembali ke linimasa</Button>
            </Link>
          }
        />
      </AppShell>
    )
  }

  function handleCompile() {
    const draft = compileEntriesToNarrative(selectedEntries)
    dispatch({ type: 'SET_COMPILE_DRAFT', draft })
    navigate('/result')
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-2xl text-ink">Susun draf studi kasus</h1>
          <p className="mt-1 text-sm text-ink-soft">
            {selectedEntries.length} entri berikut akan digabung jadi satu narasi, urut dari yang
            paling lama.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {selectedEntries.map((entry) => (
            <Card key={entry.id} className="flex flex-col gap-1">
              <Tag>{formatDate(entry.createdAt)}</Tag>
              <p className="text-sm text-ink">{entry.whatWasDone}</p>
            </Card>
          ))}
        </div>

        <Button onClick={handleCompile} className="self-start">
          Susun draf narasi →
        </Button>
      </div>
    </AppShell>
  )
}
