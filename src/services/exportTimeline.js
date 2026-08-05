// exportTimeline.js
//
// Turns a compiled case-study draft (see services/compileNarrative.js)
// into downloadable Markdown or JSON — same scope and approach as
// exportPortfolio.js for the Jejak tool: plain text only, no PDF/publishing
// yet.

import { downloadTextFile } from './download'

export function compileDraftToMarkdown(draft) {
  return `# ${draft.title}\n\n${draft.narrative}\n`
}

export function compileDraftToJson(draft) {
  return JSON.stringify(draft, null, 2)
}

export function downloadCompileDraftAsMarkdown(draft) {
  downloadTextFile('portofolio-berjalan-studi-kasus.md', compileDraftToMarkdown(draft), 'text/markdown')
}

export function downloadCompileDraftAsJson(draft) {
  downloadTextFile('portofolio-berjalan-studi-kasus.json', compileDraftToJson(draft), 'application/json')
}
