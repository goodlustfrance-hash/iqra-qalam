import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { jsonBody } from '@/lib/validate'

const INTERVALS = [1, 3, 7, 14, 30, 60, 90]

function getInterval(count: number): number {
  return INTERVALS[Math.min(count, INTERVALS.length - 1)]
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const body = await jsonBody(req)
  const memorizationId = body?.memorizationId
  const rating = body?.rating

  // L'identifiant part dans une clause where : on impose une chaine courte
  // plutot que de laisser passer un objet, qu'un filtre Prisma interpreterait.
  if (typeof memorizationId !== 'string' || memorizationId.length === 0 || memorizationId.length > 64) {
    return NextResponse.json({ error: 'Paramètres invalides' }, { status: 400 })
  }
  if (rating !== 'easy' && rating !== 'medium' && rating !== 'hard') {
    return NextResponse.json({ error: 'Paramètres invalides' }, { status: 400 })
  }

  const item = await prisma.memorization.findFirst({
    where: { id: memorizationId, userId: session.user.id },
  })
  if (!item) {
    return NextResponse.json({ error: 'Non trouvé' }, { status: 404 })
  }

  let newReviewCount = item.reviewCount
  let intervalDays: number

  if (rating === 'easy') {
    newReviewCount += 1
    intervalDays = getInterval(newReviewCount)
  } else if (rating === 'medium') {
    intervalDays = getInterval(newReviewCount)
  } else {
    newReviewCount = 0
    intervalDays = 1
  }

  const nextReviewAt = new Date(Date.now() + intervalDays * 24 * 60 * 60 * 1000)
  const status = newReviewCount >= 3 ? 'mastered' : 'learning'

  const updated = await prisma.memorization.update({
    where: { id: memorizationId },
    data: {
      reviewCount: newReviewCount,
      lastReviewedAt: new Date(),
      nextReviewAt,
      status,
    },
  })

  return NextResponse.json({
    success: true,
    nextReviewAt,
    intervalDays,
    status: updated.status,
  })
}