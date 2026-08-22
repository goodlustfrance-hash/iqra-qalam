import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ayahRef, surahNumber, memorizationStatus, jsonBody } from '@/lib/validate'

const UNAUTH = NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
const BAD = () => NextResponse.json({ error: 'Paramètres invalides' }, { status: 400 })

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return UNAUTH

  const { searchParams } = new URL(req.url)
  const raw = searchParams.get('surah')
  const surah = raw === null ? null : surahNumber(raw)
  if (raw !== null && surah === null) return BAD()

  const items = await prisma.memorization.findMany({
    where: { userId: session.user.id, ...(surah !== null && { surahNumber: surah }) },
    orderBy: [{ surahNumber: 'asc' }, { ayahNumber: 'asc' }],
    take: 1000,
  })

  return NextResponse.json(items)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return UNAUTH

  const body = await jsonBody(req)
  const ref = body && ayahRef(body)
  const status = body && memorizationStatus(body.status)
  if (!ref || !status) return BAD()

  const item = await prisma.memorization.upsert({
    where: { userId_surahNumber_ayahNumber: { userId: session.user.id, ...ref } },
    create: { userId: session.user.id, ...ref, status, nextReviewAt: new Date() },
    update: {
      status,
      ...(status === 'mastered' && {
        lastReviewedAt: new Date(),
        reviewCount: { increment: 1 },
      }),
    },
  })

  return NextResponse.json(item)
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) return UNAUTH

  const body = await jsonBody(req)
  const ref = body && ayahRef(body)
  // Un corps vide effaçait sinon toute la mémorisation de l'utilisateur.
  if (!ref) return BAD()

  await prisma.memorization.deleteMany({ where: { userId: session.user.id, ...ref } })
  return NextResponse.json({ success: true })
}
