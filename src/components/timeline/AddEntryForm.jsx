// AddEntryForm.jsx
//
// The "tambah entri mingguan" form — deliberately short (per the brief:
// "form ringkas, bukan formulir panjang"): exactly two required text
// fields plus one optional image. This component only knows how to
// collect and validate that input; it doesn't know about routing or
// TimelineContext — it just calls `onSubmit(entry)` with a plain object,
// which AddEntryPage.jsx is responsible for dispatching and navigating.

import { useEffect, useState } from 'react'
import Button from '../ui/Button'
import { fileToThumbnailDataUrl } from '../../services/thumbnails'

export default function AddEntryForm({ onSubmit }) {
  const [whatWasDone, setWhatWasDone] = useState('')
  const [mainChallenge, setMainChallenge] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // The preview is just a temporary object URL for this form's own live
  // feedback (not what gets saved — see handleSubmit) so it must be
  // revoked whenever it's replaced or the form unmounts.
  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl)
    }
  }, [imagePreviewUrl])

  function handleImageChange(event) {
    const file = event.target.files[0]
    if (!file) return
    setImageFile(file)
    setImagePreviewUrl(URL.createObjectURL(file))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!whatWasDone.trim() || !mainChallenge.trim()) return

    setIsSubmitting(true)

    // fileToThumbnailDataUrl expects the same normalized "descriptor" shape
    // used across the app (see services/fileSource.js) — here we build a
    // minimal one on the spot since this form only ever handles one plain
    // <input type="file">, not a full FileSource.
    let imageDataUrl = null
    if (imageFile) {
      imageDataUrl = await fileToThumbnailDataUrl({
        file: imageFile,
        mimeType: imageFile.type,
        extension: imageFile.name.split('.').pop()?.toLowerCase() ?? '',
      })
    }

    onSubmit({ whatWasDone: whatWasDone.trim(), mainChallenge: mainChallenge.trim(), imageDataUrl })
    setIsSubmitting(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-ink">Apa yang kamu kerjakan minggu ini?</span>
        <textarea
          value={whatWasDone}
          onChange={(e) => setWhatWasDone(e.target.value)}
          required
          rows={3}
          placeholder="Mis. menyusun sketsa denah lantai 1..."
          className="rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:ring-1 focus-visible:ring-clay"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-ink">Apa tantangan utamanya?</span>
        <textarea
          value={mainChallenge}
          onChange={(e) => setMainChallenge(e.target.value)}
          required
          rows={3}
          placeholder="Mis. menyeimbangkan pencahayaan alami dengan privasi..."
          className="rounded-control border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus-visible:ring-1 focus-visible:ring-clay"
        />
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-ink">Unggah 1 gambar (opsional)</span>
        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="text-sm text-ink-soft file:mr-3 file:rounded-control file:border-0 file:bg-surface-muted file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-ink"
        />
        {imagePreviewUrl && (
          <img
            src={imagePreviewUrl}
            alt=""
            className="mt-1 h-24 w-24 rounded-control object-cover"
          />
        )}
      </label>

      <Button type="submit" disabled={isSubmitting} className="self-start">
        {isSubmitting ? 'Menyimpan…' : 'Simpan entri'}
      </Button>
    </form>
  )
}
