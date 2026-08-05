// FileIcon.jsx
//
// Small inline SVG icon set used as a thumbnail fallback for non-image
// files (PDFs, documents, 3D model exports, spreadsheets). Keeping these
// as plain inline SVG avoids pulling in an icon library dependency for
// what is, so far, five simple glyphs.

const STROKE = 'currentColor'

function Base({ children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke={STROKE}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-8 w-8"
    >
      {children}
    </svg>
  )
}

const ICONS = {
  pdf: (
    <Base>
      <path d="M6 2h9l5 5v15H6z" />
      <path d="M15 2v5h5" />
      <path d="M9 13h1.5a1.5 1.5 0 0 1 0 3H9v-4.5" />
      <path d="M13.5 16.5V12h2" />
      <path d="M13.5 14h1.5" />
    </Base>
  ),
  document: (
    <Base>
      <path d="M6 2h9l5 5v15H6z" />
      <path d="M15 2v5h5" />
      <path d="M9 13h6" />
      <path d="M9 16.5h6" />
    </Base>
  ),
  model: (
    <Base>
      <path d="M12 2 3 7l9 5 9-5-9-5Z" />
      <path d="M3 12l9 5 9-5" />
      <path d="M3 7v10l9 5 9-5V7" />
    </Base>
  ),
  sheet: (
    <Base>
      <path d="M6 2h9l5 5v15H6z" />
      <path d="M15 2v5h5" />
      <path d="M9 12h6M9 16h6M12 12v6" />
    </Base>
  ),
  image: (
    <Base>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="1.75" />
      <path d="m4 18 5-5 4 4 3-3 4 4" />
    </Base>
  ),
  other: (
    <Base>
      <path d="M6 2h9l5 5v15H6z" />
      <path d="M15 2v5h5" />
    </Base>
  ),
}

export default function FileIcon({ kind = 'other', className = '' }) {
  return (
    <div className={`flex items-center justify-center text-ink-faint ${className}`}>
      {ICONS[kind] ?? ICONS.other}
    </div>
  )
}
