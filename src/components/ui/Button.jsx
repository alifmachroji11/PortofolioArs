// Button.jsx
//
// One shared button component so every action in the app looks and
// behaves consistently. `variant` picks the color treatment; everything
// else (padding, radius, transition) stays the same across variants so the
// UI feels like one system instead of a pile of one-off buttons.

const VARIANT_CLASSES = {
  primary: 'bg-clay text-white hover:bg-clay-dark active:scale-[0.98]',
  secondary:
    'bg-transparent text-ink border border-border hover:bg-surface-muted active:scale-[0.98]',
  accept: 'bg-sage text-white hover:opacity-90 active:scale-[0.98]',
  reject:
    'bg-transparent text-rust border border-rust-soft hover:bg-rust-soft active:scale-[0.98]',
  ghost: 'bg-transparent text-ink-soft hover:text-ink hover:bg-surface-muted',
}

export default function Button({
  children,
  variant = 'primary',
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      disabled={disabled}
      className={`
        inline-flex items-center justify-center gap-2 rounded-control
        px-4 py-2.5 text-sm font-medium
        transition-all duration-150 ease-out
        disabled:opacity-40 disabled:cursor-not-allowed disabled:active:scale-100
        focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay
        ${VARIANT_CLASSES[variant]}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  )
}
