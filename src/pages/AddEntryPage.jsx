// AddEntryPage.jsx (`/add-entry`) — hosts the short add-entry form, wires
// its submission to TimelineContext, and returns to the timeline.
//
// This page intentionally has almost no step-breadcrumb presence (see
// config/steps.js — it isn't one of the numbered TIMELINE_STEPS) since
// it's a quick detour from /timeline, not a forward step in the flow.

import { useNavigate, Link } from 'react-router-dom'
import AppShell from '../components/AppShell'
import AddEntryForm from '../components/timeline/AddEntryForm'
import { useTimeline } from '../state/TimelineContext'

export default function AddEntryPage() {
  const { dispatch } = useTimeline()
  const navigate = useNavigate()

  function handleSubmit(entry) {
    dispatch({ type: 'ADD_ENTRY', ...entry })
    navigate('/timeline')
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        <div>
          <Link to="/timeline" className="text-sm text-ink-faint hover:text-ink-soft">
            ← Kembali ke linimasa
          </Link>
          <h1 className="font-display mt-2 text-2xl text-ink">Tambah entri mingguan</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Cukup catat apa yang kamu kerjakan minggu ini — tidak perlu formulir panjang.
          </p>
        </div>

        <AddEntryForm onSubmit={handleSubmit} />
      </div>
    </AppShell>
  )
}
