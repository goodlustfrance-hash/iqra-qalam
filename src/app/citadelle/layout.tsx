import type { Metadata } from 'next'

// La page d'accueil du livre est un composant client : son titre d'onglet
// se déclare ici. Les pages de chapitre le remplacent par le leur.
export const metadata: Metadata = {
  title: 'La Citadelle du Musulman — Iqra & Qalam',
  description: 'Hisn al-Muslim en entier : invocations du Coran et de la Sunna avec texte arabe, phonétique, traduction et récitation.',
}

export default function CitadelleLayout({ children }: { children: React.ReactNode }) {
  return children
}
