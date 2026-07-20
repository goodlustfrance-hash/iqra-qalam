'use client'
import { annotateTajwid, TAJWID_COLORS } from '@/lib/tajwid'
import { cn } from '@/lib/utils'

export function TajwidText({
  arabic,
  className,
}: {
  arabic: string
  className?: string
}) {
  const segments = annotateTajwid(arabic)

  return (
    <p
      dir="rtl"
      className={cn('font-arabic text-3xl leading-loose', className)}
    >
      {segments.map((seg, i) => {
        if (!seg.rule) {
          return (
            <span key={i} className="text-primary-900 dark:text-parchment-50">
              {seg.text}
            </span>
          )
        }
        const c = TAJWID_COLORS[seg.rule]
        return (
          <span key={i} className={`${c.light} ${c.dark} font-semibold`} title={c.label}>
            {seg.text}
          </span>
        )
      })}
    </p>
  )
}