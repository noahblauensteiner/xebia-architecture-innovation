interface SpritePlaceholderProps {
  size?: number
}

export function SpritePlaceholder({ size = 96 }: SpritePlaceholderProps) {
  return (
    <div
      className="flex flex-col items-center justify-center rounded bg-surface2 text-muted"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        className="mb-1 opacity-50"
        style={{ width: size * 0.5, height: size * 0.5 }}
      >
        <circle cx="12" cy="12" r="9" />
        <line x1="3" y1="12" x2="21" y2="12" />
        <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
      </svg>
      {size >= 80 && (
        <span className="text-xs text-muted opacity-70">Custom form</span>
      )}
    </div>
  )
}
