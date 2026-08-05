// Dropzone.jsx
//
// The onboarding "connect a folder" interaction, simulated for the MVP as
// described in the brief: a drag-and-drop area for multiple files, plus a
// secondary "pilih folder" button. The folder button uses the
// `webkitdirectory` input attribute, which makes the browser fill in each
// file's `webkitRelativePath` — that's what lets detectProjects.js group
// files by their original folder name later on.
//
// Both paths funnel into the same `onFilesSelected(fileList)` callback, so
// from the app's point of view there's only one way files arrive.

import { useRef, useState } from 'react'

export default function Dropzone({ onFilesSelected }) {
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)
  const folderInputRef = useRef(null)

  function handleDrop(event) {
    event.preventDefault()
    setIsDragging(false)
    if (event.dataTransfer.files.length > 0) {
      onFilesSelected(event.dataTransfer.files)
    }
  }

  function handleInputChange(event) {
    if (event.target.files.length > 0) {
      onFilesSelected(event.target.files)
    }
    // Reset so selecting the exact same file(s) again still fires onChange.
    event.target.value = ''
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click()
      }}
      className={`
        flex cursor-pointer flex-col items-center gap-3 rounded-card border-2 border-dashed
        px-6 py-14 text-center transition-colors duration-150
        ${isDragging ? 'border-clay bg-clay-soft/40' : 'border-border bg-surface'}
      `}
    >
      <UploadIcon />
      <div>
        <p className="font-medium text-ink">Seret dan lepas berkas di sini</p>
        <p className="mt-1 text-sm text-ink-soft">atau klik untuk memilih beberapa berkas</p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleInputChange}
      />

      {/* Stop propagation so clicking this button doesn't also trigger the
          dropzone's own onClick (which would open the plain file picker). */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          folderInputRef.current?.click()
        }}
        className="text-sm font-medium text-clay underline underline-offset-2 hover:text-clay-dark"
      >
        atau pilih folder utuh
      </button>
      <input
        ref={folderInputRef}
        type="file"
        multiple
        webkitdirectory=""
        directory=""
        className="hidden"
        onChange={handleInputChange}
      />
    </div>
  )
}

function UploadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-9 w-9 text-ink-faint"
    >
      <path d="M12 16V4" />
      <path d="m7 9 5-5 5 5" />
      <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
    </svg>
  )
}
