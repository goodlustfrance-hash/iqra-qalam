import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      preferredTranslation: true,
      preferredReciter: true,
    },
  })
  return NextResponse.json(user)
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const { preferredTranslation, preferredReciter } = await req.json()

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      ...(preferredTranslation && { preferredTranslation }),
      ...(preferredReciter && { preferredReciter }),
    },
    select: {
      preferredTranslation: true,
      preferredReciter: true,
    },
  })

  return NextResponse.json(user)
}