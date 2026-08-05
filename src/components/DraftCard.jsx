// DraftCard.jsx
//
// One card per auto-detected project draft on the /review-drafts page.
// Shows an editable title + summary, a thumbnail (or icon fallback), the
// files that were grouped together, and the accept/reject/edit actions
// from the brief.

import { useEffect, useState } from 'react'
import Card from './ui/Card'
import Tag from './ui/Tag'
import Button from './ui/Button'
import FileIcon from './ui/FileIcon'
import { createPreviewUrl, revokePreviewUrl, getFileIconKind, fileToThumbnailDataUrl } from '../services/thumbnails'
import { useJejak } from '../state/JejakContext'

const STATUS_LABEL = {
  pending: null,
  accepted: { text: 'Diterima', className: 'bg-sage-soft text-sage' },
  rejected: { text: 'Ditolak', className: 'bg-rust-soft text-rust' },
}

export default function DraftCard({ draft }) {
  const { dispatch } = useJejak()
  const [previewUrl, setPreviewUrl] = useState(null)
  const [isAccepting, setIsAccepting] = useState(false)

  // Build a live thumbnail preview for the main file while this draft is
  // still pending review. This is a cheap object URL, not saved anywhere —
  // it only needs to survive as long as this card is on screen.
  useEffect(() => {
    const url = createPreviewUrl(draft.mainFile)
    setPreviewUrl(url)
    return () => revokePreviewUrl(url)
  }, [draft.mainFile])

  function handleTitleChange(event) {
    dispatch({ type: 'UPDATE_DRAFT', id: draft.id, changes: { title: event.target.value } })
  }

  function handleSummaryChange(event) {
    dispatch({ type: 'UPDATE_DRAFT', id: draft.id, changes: { summary: event.target.value } })
  }

  async function handleAccept() {
    setIsAccepting(true)
    // Convert the thumbnail to a persistable base64 data URL only now —
    // this is the one moment a draft's data needs to survive a page
    // refresh, so it's the only moment we pay the conversion cost.
    const thumbnailDataUrl = await fileToThumbnailDataUrl(draft.mainFile)
    dispatch({ type: 'UPDATE_DRAFT', id: draft.id, changes: { thumbnailDataUrl } })
    dispatch({ type: 'SET_DRAFT_STATUS', id: draft.id, status: 'accepted' })
    setIsAccepting(false)
  }

  function handleReject() {
    dispatch({ type: 'SET_DRAFT_STATUS', id: draft.id, status: 'rejected' })
  }

  function handleUndo() {
    dispatch({ type: 'SET_DRAFT_STATUS', id: draft.id, status: 'pending' })
  }

  const statusBadge = STATUS_LABEL[draft.status]
  const extraFileCount = draft.files.length - 1

  return (
    <Card className="flex flex-col gap-4 sm:flex-row">
      <div className="h-28 w-full shrink-0 overflow-hidden rounded-control bg-surface-muted sm:h-24 sm:w-24">
        {previewUrl ? (
          <img src={previewUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <FileIcon kind={getFileIconKind(draft.mainFile)} />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <input
            value={draft.title}
            onChange={handleTitleChange}
            disabled={draft.status !== 'pending'}
            className="font-display w-full flex-1 border-none bg-transparent text-lg text-ink outline-none focus-visible:ring-1 focus-visible:ring-clay disabled:opacity-70"
          />
          {statusBadge && (
            <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusBadge.className}`}>
              {statusBadge.text}
            </span>
          )}
        </div>

        <textarea
          value={draft.summary}
          onChange={handleSummaryChange}
          disabled={draft.status !== 'pending'}
          rows={3}
          className="w-full resize-none rounded-control border border-border bg-paper px-3 py-2 text-sm text-ink-soft outline-none focus-visible:ring-1 focus-visible:ring-clay disabled:opacity-70"
        />

        <div className="flex flex-wrap gap-1.5">
          <Tag>{draft.files[0].name}</Tag>
          {extraFileCount > 0 && <Tag>+{extraFileCount} berkas lainnya</Tag>}
        </div>

        <div className="flex gap-2">
          {draft.status === 'pending' ? (
            <>
              <Button variant="accept" onClick={handleAccept} disabled={isAccepting}>
                {isAccepting ? 'Menyimpan…' : 'Terima'}
              </Button>
              <Button variant="reject" onClick={handleReject}>
                Tolak
              </Button>
            </>
          ) : (
            <Button variant="ghost" onClick={handleUndo}>
              Urungkan
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}
