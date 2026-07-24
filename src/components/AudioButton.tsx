'use client'
import { PlayButton } from './PlayButton'

interface Props {
  text: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

/**
 * Alias vers PlayButton — même comportement partout (idle → loading spinner → playing pulse).
 */
export function AudioButton({ text, size = 'md', className }: Props) {
  return <PlayButton text={text} size={size} className={className} />
}
