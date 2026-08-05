// PortfolioPage.jsx — step 3 of 3.
//
// The confirmed, accepted portfolio entries, plus MVP export to Markdown
// or JSON (per the brief: no PDF / public web page yet).

import { Link } from 'react-router-dom'
import AppShell from '../components/AppShell'
import Card from '../components/ui/Card'
import Tag from '../components/ui/Tag'
import Button from '../components/ui/Button'
import EmptyState from '../components/ui/EmptyState'
import FileIcon from '../components/ui/FileIcon'
import { useJejak } from '../state/JejakContext'
import { downloadPortfolioAsMarkdown, downloadPortfolioAsJson } from '../services/exportPortfolio'

export default function PortfolioPage() {
  const { state } = useJejak()
  const { portfolioEntries } = state

  if (portfolioEntries.length === 0) {
    return (
      <AppShell>
        <EmptyState
          title="Portofolio masih kosong"
          description="Terima setidaknya satu draf proyek di halaman peninjauan agar muncul di sini."
          action={
            <Link to="/review-drafts">
              <Button>Tinjau draf</Button>
            </Link>
          }
        />
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="font-display text-2xl text-ink">Portofolio kamu</h1>
            <p className="mt-1 text-sm text-ink-soft">
              {portfolioEntries.length} entri siap diekspor.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => downloadPortfolioAsMarkdown(portfolioEntries)}>
              Ekspor Markdown
            </Button>
            <Button variant="secondary" onClick={() => downloadPortfolioAsJson(portfolioEntries)}>
              Ekspor JSON
            </Button>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {portfolioEntries.map((entry) => (
            <Card key={entry.id} className="flex flex-col gap-4 sm:flex-row">
              <div className="h-28 w-full shrink-0 overflow-hidden rounded-control bg-surface-muted sm:h-24 sm:w-24">
                {entry.thumbnailDataUrl ? (
                  <img src={entry.thumbnailDataUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <FileIcon kind="other" />
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-2">
                <h2 className="font-display text-lg text-ink">{entry.title}</h2>
                <p className="text-sm text-ink-soft">{entry.summary}</p>
                <div className="flex flex-wrap gap-1.5">
                  <Tag>{entry.fileCount} berkas</Tag>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  )
}
