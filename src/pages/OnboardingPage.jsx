// OnboardingPage.jsx — step 1 of 3.
//
// Lets the user "connect" their files (simulated via local upload — see
// services/fileSource.js for the abstraction that would later support a
// real Google Drive connection), previews what was picked up, and then
// runs the auto-detection step before moving to /review-drafts.

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppShell from '../components/AppShell'
import Dropzone from '../components/Dropzone'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import FileIcon from '../components/ui/FileIcon'
import { LocalUploadSource } from '../services/fileSource'
import { detectProjectDrafts } from '../services/detectProjects'
import { getFileIconKind } from '../services/thumbnails'
import { useJejak } from '../state/JejakContext'

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function OnboardingPage() {
  const { state, dispatch } = useJejak()
  const [isDetecting, setIsDetecting] = useState(false)
  const navigate = useNavigate()

  async function handleFilesSelected(fileList) {
    const files = await LocalUploadSource.listFiles(fileList)
    dispatch({ type: 'SET_UPLOADED_FILES', files })
  }

  function handleDetect() {
    setIsDetecting(true)
    // Detection is synchronous and fast even for a few hundred files, but
    // we still hop a tick so the button's loading state has a chance to
    // paint before the (brief) main-thread work runs.
    setTimeout(() => {
      const drafts = detectProjectDrafts(state.uploadedFiles)
      dispatch({ type: 'SET_DRAFT_CANDIDATES', drafts })
      setIsDetecting(false)
      navigate('/review-drafts')
    }, 0)
  }

  return (
    <AppShell>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-display text-2xl text-ink">Hubungkan berkas kamu</h1>
          <p className="mt-1 text-sm text-ink-soft">
            Untuk MVP ini, hubungkan folder disimulasikan lewat unggah berkas lokal.
            Nantinya langkah ini bisa diganti dengan koneksi langsung ke Google Drive.
          </p>
        </div>

        <Dropzone onFilesSelected={handleFilesSelected} />

        {state.uploadedFiles.length > 0 && (
          <Card className="flex flex-col gap-3">
            <p className="text-sm font-medium text-ink">
              {state.uploadedFiles.length} berkas siap dianalisis
            </p>
            <ul className="flex max-h-64 flex-col gap-2 overflow-y-auto">
              {state.uploadedFiles.map((file) => (
                <li key={file.id} className="flex items-center gap-3 text-sm">
                  <FileIcon kind={getFileIconKind(file)} className="h-8 w-8 shrink-0" />
                  <span className="truncate text-ink">{file.relativePath || file.name}</span>
                  <span className="ml-auto shrink-0 text-xs text-ink-faint">
                    {formatSize(file.size)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}

        <Button
          onClick={handleDetect}
          disabled={state.uploadedFiles.length === 0 || isDetecting}
          className="self-start"
        >
          {isDetecting ? 'Menganalisis…' : 'Deteksi proyek →'}
        </Button>
      </div>
    </AppShell>
  )
}
