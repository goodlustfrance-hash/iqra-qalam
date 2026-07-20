import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const surahNumber = searchParams.get('surah')

  const where: { userId: string; surahNumber?: number } = {
    userId: session.user.id,
  }
  if (surahNumber) where.surahNumber = parseInt(surahNumber, 10)

  const items = await prisma.memorization.findMany({
    where,
    orderBy: [{ surahNumber: 'asc' }, { ayahNumber: 'asc' }],
  })

  return NextResponse.json(items)
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { surahNumber, ayahNumber, status } = await req.json()

  if (!surahNumber || !ayahNumber || !status) {
    return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 })
  }

  const item = await prisma.memorization.upsert({
    where: {
      userId_surahNumber_ayahNumber: {
        userId: session.user.id,
        surahNumber,
        ayahNumber,
      },
    },
    create: {
      userId: session.user.id,
      surahNumber,
      ayahNumber,
      status,
      nextReviewAt: new Date(),
    },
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
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { surahNumber, ayahNumber } = await req.json()

  await prisma.memorization.deleteMany({
    where: {
      userId: session.user.id,
      surahNumber,
      ayahNumber,
    },
  })

  return NextResponse.json({ success: true })
}