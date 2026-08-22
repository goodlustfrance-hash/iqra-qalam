/**
 * Règles partagées entre l'inscription et la connexion.
 *
 * Les deux DOIVENT normaliser l'adresse de la même façon : si l'inscription
 * enregistre « Ali@Site.fr » et que la connexion cherche « ali@site.fr »,
 * le compte devient inaccessible — et inversement, deux normalisations
 * différentes laissent créer deux comptes pour la même adresse.
 */

export const PASSWORD_MIN = 8
// bcrypt ignore ce qui dépasse 72 octets ; au-delà on ne gagne rien et on
// offre à un attaquant un moyen de faire hacher un mégaoctet par requête.
export const PASSWORD_MAX = 72
export const EMAIL_MAX = 254
export const NAME_MAX = 60

/** Forme d'adresse acceptée : volontairement stricte, sans point ni tiret en tête. */
const EMAIL_RE = /^[^\s@]+@[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]*[a-zA-Z0-9])?)+$/

export function normalizeEmail(raw: unknown): string {
  if (typeof raw !== 'string') return ''
  // La normalisation Unicode vient AVANT la validation : sans elle, deux
  // écritures d'un même caractère passent pour des adresses distinctes.
  return raw.normalize('NFKC').trim().toLowerCase().slice(0, EMAIL_MAX)
}

export function isValidEmail(email: string): boolean {
  return email.length >= 6 && email.length <= EMAIL_MAX && EMAIL_RE.test(email)
}

/** Message d'erreur en français, ou null si le mot de passe convient. */
export function passwordProblem(raw: unknown): string | null {
  if (typeof raw !== 'string') return 'Mot de passe requis'
  if (raw.length < PASSWORD_MIN) return `Mot de passe trop court (${PASSWORD_MIN} caractères minimum)`
  if (raw.length > PASSWORD_MAX) return `Mot de passe trop long (${PASSWORD_MAX} caractères maximum)`
  // Un mot de passe entièrement numérique est ce que produisent les listes
  // d'attaque les plus courantes.
  if (/^\d+$/.test(raw)) return 'Choisis un mot de passe qui ne soit pas uniquement des chiffres'
  return null
}

export function cleanName(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const name = raw.trim().slice(0, NAME_MAX)
  return name.length > 0 ? name : null
}
