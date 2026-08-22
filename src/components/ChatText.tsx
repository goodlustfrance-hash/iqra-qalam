import React from 'react'

// Exclut les chevrons et la ponctuation finale : les modèles écrivent souvent
// les liens en autolien markdown (<https://…>) ou collés à un point.
const URL_RE = /(https?:\/\/[^\s<>()]+[^\s<>().,;:!?»"'])/g
const BOLD_RE = /\*\*([^*\n]+)\*\*/g

// Les modèles de raisonnement formatent en markdown même quand on leur demande
// du texte brut. Plutôt que d'afficher les symboles, on rend le gras réellement.
function renderBold(text: string, key: string): React.ReactNode[] {
  return text.split(BOLD_RE).map((segment, i) =>
    i % 2 === 1
      ? <strong key={`${key}-b${i}`} className="font-semibold">{segment}</strong>
      : <React.Fragment key={`${key}-t${i}`}>{segment}</React.Fragment>
  )
}

export function ChatText({ text }: { text: string }) {
  const clean = text
    // Chevrons d'autolien : ni dans le href, ni affichés en texte parasite.
    .replace(/<(https?:\/\/[^\s<>]+)>/g, '$1')
    // Marqueurs de titre markdown en début de ligne.
    .replace(/^#{1,6}[ \t]+/gm, '')
    // Filets horizontaux (---, ***) : la ligne vide joue déjà ce rôle ici.
    .replace(/^[ \t]*([-*_])\1{2,}[ \t]*$/gm, '')

  const parts = clean.split(URL_RE)
  return (
    <p className="whitespace-pre-wrap leading-relaxed break-words">
      {parts.map((part, i) => {
        URL_RE.lastIndex = 0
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
        return <React.Fragment key={i}>{renderBold(part, String(i))}</React.Fragment>
      })}
    </p>
  )
}
