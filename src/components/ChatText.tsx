import React from 'react'

// Exclut les chevrons et la ponctuation finale : les modèles écrivent souvent
// les liens en autolien markdown (<https://…>) ou collés à un point.
const URL_RE = /(https?:\/\/[^\s<>()]+[^\s<>().,;:!?»"'])/g

export function ChatText({ text }: { text: string }) {
  // Retire les chevrons d'autolien pour qu'ils ne finissent ni dans le href
  // ni affichés en texte parasite.
  const parts = text.replace(/<(https?:\/\/[^\s<>]+)>/g, '$1').split(URL_RE)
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
