/**
 * Validation des entrées d'API.
 *
 * Prisma protège déjà de l'injection SQL, mais pas de l'absurde : un numéro de
 * sourate à 10^9, une note d'un mégaoctet ou un statut inventé passent sans
 * broncher et polluent la base de façon durable. Chaque valeur venue du client
 * est donc contrainte ici avant d'atteindre la couche de données.
 */

import { TRANSLATIONS, RECITERS } from './constants'

/** Le Coran compte 114 sourates ; la plus longue (Al-Baqara) a 286 versets. */
const SURAH_MAX = 114
const AYAH_MAX = 286

export const NOTE_MAX = 1000

/** Entier borné, ou null si la valeur est inexploitable. */
function boundedInt(raw: unknown, min: number, max: number): number | null {
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' ? Number(raw) : NaN
  if (!Number.isInteger(n) || n < min || n > max) return null
  return n
}

export function surahNumber(raw: unknown): number | null {
  return boundedInt(raw, 1, SURAH_MAX)
}

export function ayahNumber(raw: unknown): number | null {
  return boundedInt(raw, 1, AYAH_MAX)
}

/** Couple sourate/verset : les deux ou rien. */
export function ayahRef(raw: { surahNumber?: unknown; ayahNumber?: unknown }):
  { surahNumber: number; ayahNumber: number } | null {
  const s = surahNumber(raw?.surahNumber)
  const a = ayahNumber(raw?.ayahNumber)
  return s !== null && a !== null ? { surahNumber: s, ayahNumber: a } : null
}

const MEMORIZATION_STATUS = ['learning', 'reviewing', 'mastered'] as const
export type MemorizationStatus = (typeof MEMORIZATION_STATUS)[number]

export function memorizationStatus(raw: unknown): MemorizationStatus | null {
  return MEMORIZATION_STATUS.includes(raw as MemorizationStatus)
    ? (raw as MemorizationStatus)
    : null
}

export function note(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim().slice(0, NOTE_MAX)
  return trimmed.length > 0 ? trimmed : null
}

/** Les préférences sont des identifiants connus, pas du texte libre. */
export function translationId(raw: unknown): string | null {
  return TRANSLATIONS.some((t) => t.id === raw) ? (raw as string) : null
}

export function reciterId(raw: unknown): string | null {
  return RECITERS.some((r) => r.id === raw) ? (raw as string) : null
}

/**
 * Lit un corps JSON en le refusant s'il n'est pas un objet. Sans ce garde-fou,
 * `null` ou un tableau traverse la déstructuration et échoue plus loin, en
 * 500 — une erreur serveur là où le client a simplement mal formé sa requête.
 */
export async function jsonBody(req: Request): Promise<Record<string, unknown> | null> {
  // Exiger le type JSON, en plus du controle d'origine du middleware : un
  // formulaire HTML ne peut emettre que trois types, dont aucun n'est
  // celui-ci. C'est ce qui distingue un appel de l'application d'un corps
  // JSON deguise en text/plain par un site tiers.
  const type = req.headers.get('content-type') || ''
  if (!type.toLowerCase().includes('application/json')) return null

  try {
    const body = await req.json()
    return body && typeof body === 'object' && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}
