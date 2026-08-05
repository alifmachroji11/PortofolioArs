// fileSource.js
//
// This file defines the *shape* of "a place files come from" and one
// concrete implementation of it: reading files the user drag-and-dropped
// or picked from a local folder.
//
// WHY THIS EXISTS (architecture note for future-you):
// The product brief says Jejak should eventually connect to Google Drive
// instead of a local folder. Rather than writing the onboarding page to
// know about "File objects" directly, it only talks to a FileSource. Later,
// you can write a `GoogleDriveSource` that implements the exact same
// `listFiles()` contract (calling the Drive API instead of reading local
// files) and swap it in on the onboarding page — no other code has to
// change, because everything downstream (detection, drafts, portfolio)
// only ever sees the normalized descriptor shape below.
//
// Normalized file descriptor shape, returned by every FileSource:
// {
//   id: string             — stable unique id
//   name: string            — "sketsa-fasad-01.jpg"
//   extension: string       — "jpg" (lowercase, no dot)
//   size: number            — bytes
//   mimeType: string        — "image/jpeg"
//   lastModified: number    — ms since epoch
//   relativePath: string|null — "Proyek Rumah Tinggal/sketsa-fasad-01.jpg"
//                                when the browser exposes folder structure
//                                (drag-and-drop of a folder), else null.
//   file: File              — the original browser File object, so later
//                              code can still read its contents/thumbnail.
// }

function extensionOf(filename) {
  const match = /\.([^.]+)$/.exec(filename)
  return match ? match[1].toLowerCase() : ''
}

function makeId() {
  // crypto.randomUUID is available in all modern browsers (secure context).
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  // Fallback for older environments — good enough for a client-only MVP.
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function normalizeFile(file) {
  return {
    id: makeId(),
    name: file.name,
    extension: extensionOf(file.name),
    size: file.size,
    mimeType: file.type || '',
    lastModified: file.lastModified,
    // webkitRelativePath is populated when files come from a dropped
    // *folder* (or a directory <input>). It's empty for plain file picks.
    relativePath: file.webkitRelativePath || null,
    file,
  }
}

// LocalUploadSource — the MVP "connection" to the user's files.
// `connect()` is async and returns the normalized descriptors, mirroring
// the shape a real GoogleDriveSource.connect() would eventually return
// (which would instead call the Drive API and might need auth/loading
// states — the async signature already leaves room for that).
export const LocalUploadSource = {
  name: 'local-upload',
  label: 'Folder lokal (drag-and-drop)',

  async listFiles(fileList) {
    const files = Array.from(fileList)
    return files.map(normalizeFile)
  },
}

// Future extension point — intentionally not implemented in the MVP:
//
// export const GoogleDriveSource = {
//   name: 'google-drive',
//   label: 'Google Drive',
//   async listFiles(folderId) {
//     // 1. Use the Drive API (files.list) to fetch metadata for a folder.
//     // 2. Map each Drive file resource to the same normalized shape above
//     //    (id, name, extension, size, mimeType, lastModified, relativePath).
//     // 3. `file` could hold a lazy download handle instead of a real File.
//   },
// }
