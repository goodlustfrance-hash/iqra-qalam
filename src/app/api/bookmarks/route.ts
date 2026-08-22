import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ayahRef, surahNumber, note as cleanNote, jsonBody } from '@/lib/validate'

const UNAUTH = NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
const BAD = () => NextResponse.json({ error: 'Paramètres invalides' }, { status: 400 })

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return UNAUTH

  const { searchParams } = new URL(req.url)
  const raw = searchParams.get('surah')
  // parseInt('12abc') donnait 12 et parseInt('x') donnait NaN, transmis tel
  // quel à Prisma : une requête invalide finissait en 500.
  const surah = raw === null ? null : surahNumber(raw)
  if (raw !== null && surah === null) return BAD()

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: session.user.id, ...(surah !== null && { surahNumber: surah }) },
    orderBy: { createdAt: 'desc' },
    // Une réponse non paginée grossit avec le compte : on borne.
    take: 500,
  })

  return NextResponse.json(bookmarks)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return UNAUTH

  const body = await jsonBody(req)
  const ref = body && ayahRef(body)
  if (!ref) return BAD()

  const note = cleanNote(body.note)
  const bookmark = await prisma.bookmark.upsert({
    where: { userId_surahNumber_ayahNumber: { userId: session.user.id, ...ref } },
    create: { userId: session.user.id, ...ref, note },
    update: { note },
  })

  return NextResponse.json(bookmark)
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return UNAUTH

  const body = await jsonBody(req)
  const ref = body && ayahRef(body)
  // Sans cette garde, un corps vide produisait un deleteMany sans critère de
  // verset : tous les signets de l'utilisateur disparaissaient d'un coup.
  if (!ref) return BAD()

  await prisma.bookmark.deleteMany({ where: { userId: session.user.id, ...ref } })
  return NextResponse.json({ success: true })
}
