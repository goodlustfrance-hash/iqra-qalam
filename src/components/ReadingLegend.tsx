/**
 * Légende des deux états du texte.
 *
 * Sans elle, un débutant qui arrive sur un verset à moitié gris croit à un
 * défaut d'affichage ou à une police qui n'a pas chargé. La couleur ne veut
 * rien dire tant qu'on ne l'a pas dite une fois.
 */
export function ReadingLegend({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-primary-600 dark:text-parchment-300 ${className}`}
    >
      <span className="flex items-center gap-1.5">
        <span dir="rtl" className="font-arabic text-lg text-primary-900 dark:text-parchment-50">
          هُوَ
        </span>
        <span>en foncé : tu sais déjà lire</span>
      </span>
      <span className="flex items-center gap-1.5">
        <span dir="rtl" className="font-arabic text-lg text-primary-300 dark:text-primary-700">
          قُلْ
        </span>
        <span>en pâle : lettres pas encore apprises</span>
      </span>
    </div>
  )
}
