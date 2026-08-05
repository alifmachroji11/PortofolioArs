// AppShell.jsx — the wrapper every page renders inside: the "Portofolio
// Berjalan" wordmark, a switcher between the app's two tools, the current
// tool's step breadcrumb, and a centered, mobile-first content column.
//
// This app bundles two independent tools under one brand:
//   - Portofolio Berjalan: manual weekly timeline -> compile (primary tool)
//   - Jejak: auto-detect portfolio drafts from uploaded files (secondary tool)
// AppShell figures out which tool is active purely from the current URL
// (see MODULES below) and shows the matching step list — so individual
// pages never need to pass a `steps` prop themselves.

import { useLocation, Link } from 'react-router-dom'
import StepProgress from './ui/StepProgress'
import { TIMELINE_STEPS, JEJAK_STEPS } from '../config/steps'

const MODULES = [
  {
    key: 'timeline',
    label: 'Portofolio Berjalan',
    homePath: '/timeline',
    routes: ['/timeline', '/add-entry', '/compile', '/result'],
    steps: TIMELINE_STEPS,
  },
  {
    key: 'jejak',
    label: 'Jejak',
    homePath: '/onboarding',
    routes: ['/onboarding', '/review-drafts', '/portfolio'],
    steps: JEJAK_STEPS,
  },
]

export default function AppShell({ children }) {
  const location = useLocation()
  const activeModule =
    MODULES.find((module) => module.routes.includes(location.pathname)) ?? MODULES[0]

  return (
    <div className="min-h-svh bg-paper">
      <header className="border-b border-border bg-paper/80 px-4 py-4 backdrop-blur-sm sm:px-8">
        <div className="mx-auto flex max-w-2xl flex-col gap-4">
          <p className="font-display text-xl tracking-tight text-ink">Portofolio Berjalan</p>

          <nav className="flex gap-1 text-sm">
            {MODULES.map((module) => {
              const isActive = module.key === activeModule.key
              return (
                <Link
                  key={module.key}
                  to={module.homePath}
                  className={`rounded-control px-3 py-1.5 font-medium transition-colors duration-150
                    ${isActive ? 'bg-clay-soft text-clay-dark' : 'text-ink-faint hover:bg-surface-muted hover:text-ink-soft'}
                  `}
                >
                  {module.label}
                </Link>
              )
            })}
          </nav>

          <StepProgress currentPath={location.pathname} steps={activeModule.steps} />
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-6 sm:px-8 sm:py-10">{children}</main>
    </div>
  )
}
