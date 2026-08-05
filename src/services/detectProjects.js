// detectProjects.js
//
// The "auto-detection" step from the brief: take a flat pile of uploaded
// files and cluster them into candidate "projects" — groups of files that
// probably belong to the same piece of work, so the user can review one
// draft entry per project instead of one entry per file.
//
// Grouping strategy, in priority order:
//   1. Folder structure — if the browser gave us a relativePath (the user
//      dropped a whole folder), files that share the same top-level folder
//      name almost certainly belong together. This is the strongest signal.
//   2. Filename pattern — for flat file picks, strip numbering/copy suffixes
//      ("sketsa-01.jpg", "sketsa-02.jpg", "sketsa (3).jpg") to find a shared
//      base name and cluster by that.
//   3. Modified-date fallback — anything left over (no folder, no shared
//      name pattern) is bucketed by the calendar day it was last modified,
//      on the theory that files touched the same day were probably worked
//      on as part of the same session/project.
//
// This is intentionally a set of simple heuristics, not a smart classifier
// — it's meant to produce a reasonable *starting* draft that a human then
// reviews, edits, or rejects on the next screen.

import { isImageFile } from './thumbnails'

function topLevelFolder(relativePath) {
  const segments = relativePath.split('/')
  // relativePath looks like "Proyek Rumah/sketsa/plan.jpg" — the first
  // segment is the folder the user actually dropped.
  return segments.length > 1 ? segments[0] : null
}

// Strips a trailing sequence/copy marker from a filename so that
// "sketsa-fasad-01", "sketsa-fasad_02", "sketsa-fasad (3)" all normalize to
// "sketsa-fasad".
function normalizeBaseName(filenameWithoutExtension) {
  return filenameWithoutExtension
    .replace(/[\s_-]*\(\d+\)$/, '') // "name (2)" -> "name"
    .replace(/[\s_-]+\d+$/, '') // "name-02" / "name_02" / "name 02" -> "name"
    .replace(/[\s_-]+$/, '') // trim leftover separators
    .trim()
}

function stripExtension(filename) {
  return filename.replace(/\.[^/.]+$/, '')
}

function toTitleCase(rawName) {
  return rawName
    .replace(/[_-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(' ')
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

// Builds the editable placeholder summary shown on each draft card. The
// user is expected to rewrite this — it's a starting point, not a finished
// caption.
function buildPlaceholderSummary(files) {
  const dates = files.map((f) => f.lastModified).sort((a, b) => a - b)
  const earliest = formatDate(dates[0])
  const latest = formatDate(dates[dates.length - 1])
  const dateRange = earliest === latest ? earliest : `${earliest} - ${latest}`

  const extensions = [...new Set(files.map((f) => f.extension.toUpperCase()).filter(Boolean))]
  const extensionList = extensions.length > 0 ? extensions.join(', ') : 'berbagai format'

  return (
    `Kandidat proyek berisi ${files.length} berkas (${extensionList}), ` +
    `diunggah dari berkas bertanggal ${dateRange}. Tulis ulang ringkasan ini ` +
    `dengan deskripsi proyek yang sebenarnya sebelum menerimanya.`
  )
}

function pickMainFile(files) {
  // Prefer the first image (most useful as a thumbnail); otherwise just
  // the first file in the group.
  return files.find(isImageFile) || files[0]
}

function buildDraft(title, files) {
  const sortedFiles = [...files].sort((a, b) => a.lastModified - b.lastModified)
  return {
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `draft-${Date.now()}-${Math.random()}`,
    title,
    summary: buildPlaceholderSummary(sortedFiles),
    files: sortedFiles,
    mainFile: pickMainFile(sortedFiles),
    status: 'pending', // 'pending' | 'accepted' | 'rejected'
    createdAt: new Date().toISOString(),
  }
}

export function detectProjectDrafts(fileDescriptors) {
  const byFolder = new Map()
  const remaining = []

  // Pass 1: group by top-level folder, when the browser told us one.
  for (const descriptor of fileDescriptors) {
    const folder = descriptor.relativePath ? topLevelFolder(descriptor.relativePath) : null
    if (folder) {
      if (!byFolder.has(folder)) byFolder.set(folder, [])
      byFolder.get(folder).push(descriptor)
    } else {
      remaining.push(descriptor)
    }
  }

  // Pass 2: for whatever's left, group by normalized filename pattern.
  const byBaseName = new Map()
  const stillRemaining = []

  for (const descriptor of remaining) {
    const base = normalizeBaseName(stripExtension(descriptor.name))
    // Require at least 3 characters so we don't cluster everything under
    // a meaningless one-letter "base name".
    if (base.length >= 3) {
      if (!byBaseName.has(base)) byBaseName.set(base, [])
      byBaseName.get(base).push(descriptor)
    } else {
      stillRemaining.push(descriptor)
    }
  }

  // Pass 3: anything with no folder and no shared name pattern gets
  // bucketed by the calendar day it was last modified.
  const byDate = new Map()
  for (const descriptor of stillRemaining) {
    const dayKey = new Date(descriptor.lastModified).toDateString()
    if (!byDate.has(dayKey)) byDate.set(dayKey, [])
    byDate.get(dayKey).push(descriptor)
  }

  const drafts = []

  for (const [folderName, files] of byFolder) {
    drafts.push(buildDraft(toTitleCase(folderName), files))
  }

  for (const [baseName, files] of byBaseName) {
    // A "group" of just one file from name-matching is a weak signal —
    // still show it (better to over-suggest than silently drop a file),
    // but the title falls back to the original filename for clarity.
    const title = files.length > 1 ? toTitleCase(baseName) : stripExtension(files[0].name)
    drafts.push(buildDraft(title, files))
  }

  for (const [dayKey, files] of byDate) {
    drafts.push(buildDraft(`Berkas ${formatDate(new Date(dayKey).getTime())}`, files))
  }

  // Newest-looking projects first (by their most recently modified file).
  return drafts.sort((a, b) => {
    const aLatest = Math.max(...a.files.map((f) => f.lastModified))
    const bLatest = Math.max(...b.files.map((f) => f.lastModified))
    return bLatest - aLatest
  })
}
