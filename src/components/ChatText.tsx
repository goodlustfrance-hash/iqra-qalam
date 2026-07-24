import React from 'react'

const URL_RE = /(https?:\/\/[^\s)]+)/g

export function ChatText({ text }: { text: string }) {
  const parts = text.split(URL_RE)
  return (
    <p className="whitespace-pre-wrap leading-relaxed break-words">
      {parts.map((part, i) => {
        if (URL_RE.test(part)) {
          URL_RE.lastIndex = 0
          const isMap = part.includes('google.com/maps')
          return (
            <a
              key={i}
              href={part}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1 underline ${isMap ? 'font-semibold text-blue-600 dark:text-blue-400' : 'text-primary-700 dark:text-gold-300'}`}
            >
              {isMap ? '🗺️ Ouvrir l\'itinéraire' : part}
            </a>
          )
        }
        return <React.Fragment key={i}>{part}</React.Fragment>
      })}
    </p>
  )
}
