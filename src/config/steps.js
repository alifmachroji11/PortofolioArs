// steps.js
//
// The step breadcrumb (see components/ui/StepProgress.jsx) is shared UI,
// but each tool in the app has its own sequence of steps. Keeping both
// arrays here — instead of hardcoded inside StepProgress — is what lets
// AppShell pick the right one for whichever tool the user is currently in.

export const TIMELINE_STEPS = [
  { path: '/timeline', label: 'Linimasa' },
  { path: '/compile', label: 'Compile' },
  { path: '/result', label: 'Hasil' },
]

export const JEJAK_STEPS = [
  { path: '/onboarding', label: 'Hubungkan' },
  { path: '/review-drafts', label: 'Tinjau' },
  { path: '/portfolio', label: 'Portofolio' },
]
