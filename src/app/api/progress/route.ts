import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ayahRef, jsonBody } from '@/lib/validate'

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

  const body = await jsonBody(req)
  const ref = body && ayahRef(body)
  if (!ref) {
    return NextResponse.json({ error: 'Paramètres invalides' }, { status: 400 })
  }

  const progress = await prisma.readingProgress.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      lastSurahNumber: ref.surahNumber,
      lastAyahNumber: ref.ayahNumber,
    },
    update: {
      lastSurahNumber: ref.surahNumber,
      lastAyahNumber: ref.ayahNumber,
    },
  })

  return NextResponse.json(progress)
}
