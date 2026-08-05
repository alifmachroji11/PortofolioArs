// seedTimelineEntries.js
//
// Dummy weekly entries shown the very first time someone opens the app
// (before they've added anything themselves). The CONTEXT section of the
// brief specifically calls out that the timeline needs to feel "alive and
// growing" from day one, even with placeholder data — so instead of
// starting from an empty list, TimelineContext falls back to these three
// entries when localStorage has nothing saved yet.
//
// Dates are computed relative to "now" (3, 2, and 1 weeks ago) so the
// timeline always looks recent, no matter when the app is actually run.

const ONE_WEEK_MS = 7 * 24 * 60 * 60 * 1000

function weeksAgo(count) {
  return Date.now() - count * ONE_WEEK_MS
}

export const seedTimelineEntries = [
  {
    id: 'seed-1',
    createdAt: weeksAgo(3),
    whatWasDone:
      'Riset preseden untuk proyek rumah tinggal minimalis — mengumpulkan referensi dari 5 rumah dengan tipologi serupa.',
    mainChallenge:
      'Sulit menemukan referensi dengan iklim tropis yang benar-benar sebanding.',
    imageDataUrl: null,
  },
  {
    id: 'seed-2',
    createdAt: weeksAgo(2),
    whatWasDone:
      'Menyusun sketsa awal denah lantai 1 dan merevisi tata ruang berdasarkan masukan dosen pembimbing.',
    mainChallenge:
      'Menyeimbangkan pencahayaan alami dengan kebutuhan privasi di ruang tidur.',
    imageDataUrl: null,
  },
  {
    id: 'seed-3',
    createdAt: weeksAgo(1),
    whatWasDone: 'Membuat model 3D massing bangunan dan rendering eksterior tahap awal.',
    mainChallenge: 'Software rendering sering crash karena model terlalu berat.',
    imageDataUrl: null,
  },
]
