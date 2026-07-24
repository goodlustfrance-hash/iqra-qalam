'use client'
import { useId } from 'react'

export function CrescentStar3D({ size = 24, className }: { size?: number; className?: string }) {
  const raw = useId()
  const id = raw.replace(/:/g, '_')
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      style={{ filter: `drop-shadow(0 1px 2px rgba(0,0,0,0.35))` }}
    >
      <defs>
        <radialGradient id={`gold_${id}`} cx="28%" cy="22%" r="95%">
          <stop offset="0%" stopColor="#fff8dc" />
          <stop offset="18%" stopColor="#ffe888" />
          <stop offset="42%" stopColor="#f2c14e" />
          <stop offset="70%" stopColor="#b8860b" />
          <stop offset="100%" stopColor="#5c3d00" />
        </radialGradient>
        <linearGradient id={`rim_${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff5c9" stopOpacity="1" />
          <stop offset="50%" stopColor="#c99b26" stopOpacity="1" />
          <stop offset="100%" stopColor="#3a2500" stopOpacity="1" />
        </linearGradient>
        <linearGradient id={`shine_${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.75" />
          <stop offset="50%" stopColor="#ffffff" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Crescent — main gold body */}
      <path
        d="M20.28 15.52c-1.29 3.15-4.35 5.36-7.94 5.36-4.73 0-8.57-3.84-8.57-8.57 0-3.59 2.21-6.65 5.36-7.94-0.62 1.34-0.96 2.83-0.96 4.4 0 5.72 4.64 10.36 10.36 10.36 0.6 0 1.18-0.05 1.75-0.15z"
        fill={`url(#gold_${id})`}
        stroke={`url(#rim_${id})`}
        strokeWidth="0.35"
      />
      {/* Crescent — glossy highlight arc */}
      <path
        d="M5.5 8.5 Q7.5 5.8 11 5.2 Q10 6.8 8.2 8.4 Q6.8 9.4 5.5 8.5 Z"
        fill={`url(#shine_${id})`}
      />
      {/* Small light dot on crescent */}
      <circle cx="6.4" cy="7.2" r="0.55" fill="#ffffff" opacity="0.95" />
      <circle cx="8.5" cy="6" r="0.28" fill="#ffffff" opacity="0.9" />

      {/* Star — main gold body */}
      <polygon
        points="18,3.5 18.9,5.8 21.3,5.8 19.4,7.3 20.1,9.6 18,8.2 15.9,9.6 16.6,7.3 14.7,5.8 17.1,5.8"
        fill={`url(#gold_${id})`}
        stroke={`url(#rim_${id})`}
        strokeWidth="0.3"
      />
      {/* Star — inner shine */}
      <polygon
        points="18,4.6 18.5,5.9 19.6,6.4 18.6,7.1 18.8,8.3 18,7.6 17.2,8.3 17.4,7.1 16.4,6.4 17.5,5.9"
        fill={`url(#shine_${id})`}
        opacity="0.9"
      />
      {/* Star sparkle */}
      <circle cx="17.5" cy="5.3" r="0.32" fill="#ffffff" opacity="0.95" />
    </svg>
  )
}
