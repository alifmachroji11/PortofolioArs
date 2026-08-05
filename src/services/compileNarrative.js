// compileNarrative.js
//
// THIS IS THE MOST IMPORTANT FILE IN THE "PORTOFOLIO BERJALAN" TOOL TO
// UNDERSTAND — it's the one place the project brief calls out as "the most
// important point for future development" (it's where AI-assisted writing
// will eventually plug in). Read this comment block fully before changing
// anything here.
//
// WHAT THIS DOES RIGHT NOW (the MVP version):
// `compileEntriesToNarrative(entries)` takes the weekly entries the user
// checked on /timeline and turns them into a single case-study draft. It
// is deliberately NOT AI-generated — it's a plain, deterministic
// concatenation:
//   1. Sort the selected entries oldest -> newest (so the story reads as
//      a real progression, regardless of the order they were checked in).
//   2. Build a title suggestion from the date range they span.
//   3. Write one structured section per entry ("apa yang dikerjakan" +
//      "tantangan utama"), joined under an intro paragraph.
//
// This keeps the feature honest — nothing here claims to be "smart", it's
// just a formatting convenience — while still giving the user a real,
// chronologically-ordered head start that they can edit by hand on
// /result before exporting.
//
// WHERE AI WOULD PLUG IN LATER (see also the README's roadmap section):
// The whole point of keeping this logic in one function with a clean
// `entries in -> { title, narrative } out` signature is that a future
// iteration can swap the body for a real Claude API call WITHOUT changing
// any of the calling code on CompilePage.jsx. Concretely, that future
// version would:
//   - Send the sorted entries (just `whatWasDone` + `mainChallenge` per
//     entry, trimmed of anything unnecessary) as structured context in a
//     prompt.
//   - Ask the model to write one flowing, cohesive narrative instead of a
//     mechanical list of week-by-week sections — e.g. connecting how one
//     week's challenge led into the next week's decision.
//   - Since fetching from an API is asynchronous, `compileEntriesToNarrative`
//     would become an `async function` returning a Promise of the same
//     `{ title, narrative, sourceEntryIds }` shape. The only change needed
//     on the calling side (CompilePage.jsx) is adding `await`.

function formatWeekLabel(timestamp) {
  return new Date(timestamp).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function compileEntriesToNarrative(entries) {
  const sorted = [...entries].sort((a, b) => a.createdAt - b.createdAt)

  const firstDate = formatWeekLabel(sorted[0].createdAt)
  const lastDate = formatWeekLabel(sorted[sorted.length - 1].createdAt)
  const dateRange = firstDate === lastDate ? firstDate : `${firstDate} - ${lastDate}`

  const title = `Studi Kasus: ${dateRange}`

  const intro =
    `Studi kasus ini merangkum ${sorted.length} entri linimasa mingguan, ` +
    `dari ${firstDate} hingga ${lastDate}. Tulis ulang bagian ini agar ` +
    `menjadi pembuka yang menjelaskan konteks proyek secara keseluruhan.`

  const sections = sorted.map((entry) => {
    return [
      `### Minggu ${formatWeekLabel(entry.createdAt)}`,
      '',
      `**Yang dikerjakan:** ${entry.whatWasDone}`,
      '',
      `**Tantangan utama:** ${entry.mainChallenge}`,
    ].join('\n')
  })

  const narrative = [intro, ...sections].join('\n\n')

  return {
    title,
    narrative,
    sourceEntryIds: sorted.map((entry) => entry.id),
  }
}
