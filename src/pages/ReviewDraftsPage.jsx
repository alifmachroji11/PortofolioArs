// ReviewDraftsPage.jsx — step 2 of 3.
//
// Shows one DraftCard per auto-detected project candidate and lets the
// user accept, reject, or edit each one before moving on to /portfolio.

import { Link, useNavigate } from 'react-router-dom'
import AppShell from '../components/AppShell'
import DraftCard from '../components/DraftCard'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import { useJejak } from '../state/JejakContext'

export default function ReviewDraftsPage() {
  const { state } = useJejak()
  const navigate = useNavigate()
  const { draftCandidates } = state

  if (draftCandidates.length === 0) {
    return (
      <AppShell>
        <EmptyState
          title="Belum ada draf untuk ditinjau"
          description="Hubungkan berkas terlebih dahulu di halaman sebelumnya agar Jejak bisa mendeteksi kandidat proyek."
          action={
            <Link to="/onboarding">
              <Button>Kembali ke onboarding</Button>
            </Link>
          }
        />
      </AppShell>
    )
  }

  const pendingCount = draftCandidates.filter((d) => d.status === 'pending').length
  const decidedCount = draftCandidates.length - pendingCount

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-2xl text-ink">Tinjau draf proyek</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Jejak mengelompokkan berkas kamu menjadi {draftCandidates.length} kandidat proyek.
            Sunting judul dan ringkasannya, lalu terima atau tolak masing-masing draf.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {draftCandidates.map((draft) => (
            <DraftCard key={draft.id} draft={draft} />
          ))}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          <p className="text-sm text-ink-soft">
            {decidedCount} dari {draftCandidates.length} draf sudah diputuskan
          </p>
          <Button onClick={() => navigate('/portfolio')}>Lihat portofolio →</Button>
        </div>
      </div>
    </AppShell>
  )
}
