// thumbnails.js
//
// Helpers for turning a normalized file descriptor (see fileSource.js) into
// something visual, plus figuring out which fallback icon to show when a
// file isn't an image (a PDF, a CAD export, a plain document, etc).

const IMAGE_EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp', 'avif'])

export function isImageFile(descriptor) {
  return (
    descriptor.mimeType.startsWith('image/') || IMAGE_EXTENSIONS.has(descriptor.extension)
  )
}

// Groups extensions into a small set of "icon kinds" the UI knows how to
// draw (see components/ui/FileIcon.jsx). Add new extensions here as needed.
export function getFileIconKind(descriptor) {
  if (isImageFile(descriptor)) return 'image'
  const ext = descriptor.extension
  if (ext === 'pdf') return 'pdf'
  if (['doc', 'docx', 'txt', 'rtf', 'odt'].includes(ext)) return 'document'
  if (['skp', 'dwg', 'dxf', 'rvt', '3dm', 'fbx', 'obj'].includes(ext)) return 'model'
  if (['xls', 'xlsx', 'csv'].includes(ext)) return 'sheet'
  return 'other'
}

// Creates a temporary, cheap-to-make preview URL for use *while reviewing*
// drafts. This is intentionally NOT saved to localStorage — object URLs
// only live as long as the page does, and re-encoding every image as
// base64 just to show a live preview would be wasteful.
export function createPreviewUrl(descriptor) {
  if (!isImageFile(descriptor)) return null
  return URL.createObjectURL(descriptor.file)
}

export function revokePreviewUrl(url) {
  if (url) URL.revokeObjectURL(url)
}

// Converts an image file into a base64 data URL. This IS safe to persist
// in localStorage (it's just a string), so we only do this conversion once
// — at the moment a draft is accepted into the portfolio.
//
// Downscales via a canvas first so a single thumbnail doesn't blow past a
// few dozen KB (localStorage has a total quota of roughly 5MB per origin).
export function fileToThumbnailDataUrl(descriptor, maxDimension = 480) {
  return new Promise((resolve) => {
    if (!isImageFile(descriptor)) {
      resolve(null)
      return
    }

    const reader = new FileReader()
    reader.onerror = () => resolve(null)
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => resolve(null)
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        // JPEG at 0.8 quality keeps thumbnails small regardless of source format.
        resolve(canvas.toDataURL('image/jpeg', 0.8))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(descriptor.file)
  })
}
