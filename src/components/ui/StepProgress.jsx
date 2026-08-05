// StepProgress.jsx — the step breadcrumb shown at the top of every page so
// the user always knows where they are in the current tool's flow.
//
// This component is shared by both tools in the app (Portofolio Berjalan's
// timeline/compile flow and the Jejak file-detection flow) — each tool has
// its own step list (see config/steps.js), passed in via the `steps` prop
// rather than hardcoded here.

import { JEJAK_STEPS } from '../../config/steps'

export default function StepProgress({ currentPath, steps = JEJAK_STEPS }) {
  const currentIndex = steps.findIndex((step) => step.path === currentPath)

  return (
    <ol className="flex items-center gap-2 text-xs font-medium sm:gap-3 sm:text-sm">
      {steps.map((step, index) => {
        const isCurrent = index === currentIndex
        const isDone = index < currentIndex
        return (
          <li key={step.path} className="flex items-center gap-2 sm:gap-3">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full border text-[11px]
                ${isCurrent ? 'border-clay bg-clay text-white' : ''}
                ${isDone ? 'border-sage bg-sage text-white' : ''}
                ${!isCurrent && !isDone ? 'border-border text-ink-faint' : ''}
              `}
            >
              {index + 1}
            </span>
            <span className={isCurrent ? 'text-ink' : 'text-ink-faint'}>{step.label}</span>
            {index < steps.length - 1 && (
              <span className="mx-1 h-px w-4 bg-border sm:w-8" aria-hidden="true" />
            )}
          </li>
        )
      })}
    </ol>
  )
}
