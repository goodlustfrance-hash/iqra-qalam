import { cn } from '@/lib/utils'

const tones = {
  green: 'bg-emerald-100 text-emerald-950',
  blue: 'bg-sky-100 text-sky-950',
  red: 'bg-rose-100 text-rose-950',
}

export function DegreeBadge({ tone, children }: { tone: keyof typeof tones; children: string }) {
  return <span className={cn('rounded-full px-2.5 py-1 text-xs font-bold', tones[tone])}>{children}</span>
}
