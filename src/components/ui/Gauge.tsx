type GaugeProps = {
  value: number
  label: string
  caption: string
}

export function Gauge({ value, label, caption }: GaugeProps) {
  const radius = 46
  const circumference = 2 * Math.PI * radius
  const clamped = Math.max(0, Math.min(100, Math.round(value)))
  const offset = circumference - (clamped / 100) * circumference

  return (
    <div className="flex flex-col items-center px-2 py-1 text-center">
      <svg viewBox="0 0 120 120" className="w-28" role="img" aria-label={`${label} ${clamped} percent`}>
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#e7eef6" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="#1563e8"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform="rotate(-90 60 60)"
          className="transition-[stroke-dashoffset] duration-700"
        />
        <text
          x="60"
          y="66"
          textAnchor="middle"
          fill="#122033"
          fontSize="22"
          fontWeight="600"
          fontFamily="IBM Plex Sans, sans-serif"
        >
          {clamped}%
        </text>
      </svg>
      <p className="text-sm font-medium text-ink">{label}</p>
      <p className="mt-0.5 text-xs text-muted">{caption}</p>
    </div>
  )
}
