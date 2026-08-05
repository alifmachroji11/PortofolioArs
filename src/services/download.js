// download.js
//
// One shared, generic "save this text as a file" primitive, used by every
// export feature in the app (Jejak's portfolio export, Portofolio
// Berjalan's compiled case-study export). Keeping it in a single place
// means both tools produce downloads the same way instead of each
// reinventing the Blob-URL dance.

export function downloadTextFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  URL.revokeObjectURL(url)
}
