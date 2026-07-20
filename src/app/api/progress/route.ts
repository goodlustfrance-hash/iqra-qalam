import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const progress = await prisma.readingProgress.findUnique({
    where: { userId: session.user.id },
  })

  return NextResponse.json(progress)
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { surahNumber, ayahNumber } = await req.json()

  if (!surahNumber || !ayahNumber) {
    return NextResponse.json({ error: 'Paramètres manquants' }, { status: 400 })
  }

  const progress = await prisma.readingProgress.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      lastSurahNumber: surahNumber,
      lastAyahNumber: ayahNumber,
    },
    update: {
      lastSurahNumber: surahNumber,
      lastAyahNumber: ayahNumber,
    },
  })

  return NextResponse.json(progress)
}