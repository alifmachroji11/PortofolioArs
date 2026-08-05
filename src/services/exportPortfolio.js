// exportPortfolio.js
//
// Turns the confirmed portfolioEntries list into downloadable files. The
// brief scopes the MVP export to Markdown and JSON only (no PDF, no
// publishing to a public URL yet) — both formats are plain text, so no
// extra libraries are needed.

import { downloadTextFile } from './download'

export function entriesToMarkdown(entries) {
  if (entries.length === 0) {
    return '# Portofolio Jejak\n\nBelum ada entri yang dikonfirmasi.\n'
  }

  const sections = entries.map((entry) => {
    const fileList = entry.files.map((f) => `- ${f.name}`).join('\n')
    return [
      `## ${entry.title}`,
      '',
      entry.summary,
      '',
      `**Jumlah berkas:** ${entry.fileCount}`,
      '',
      fileList,
    ].join('\n')
  })

  return `# Portofolio Jejak\n\n${sections.join('\n\n---\n\n')}\n`
}

export function entriesToJson(entries) {
  return JSON.stringify(entries, null, 2)
}

export function downloadPortfolioAsMarkdown(entries) {
  downloadTextFile('jejak-portofolio.md', entriesToMarkdown(entries), 'text/markdown')
}

export function downloadPortfolioAsJson(entries) {
  downloadTextFile('jejak-portofolio.json', entriesToJson(entries), 'application/json')
}
