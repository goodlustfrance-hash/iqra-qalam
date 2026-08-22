import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { translationId, reciterId, jsonBody } from '@/lib/validate'

const SELECT = { preferredTranslation: true, preferredReciter: true } as const

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: SELECT,
  })
  return NextResponse.json(user)
}

export async function PUT(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Non authentifié' }, { status: 401 })
  }

  const body = await jsonBody(req)
  if (!body) {
    return NextResponse.json({ error: 'Requête invalide' }, { status: 400 })
  }

  // Les deux champs sont des identifiants d'une liste fermée. Accepter du texte
  // libre laissait stocker une chaîne quelconque, ensuite réinjectée dans les
  // URL de traduction et de récitation.
  const preferredTranslation = translationId(body.preferredTranslation)
  const preferredReciter = reciterId(body.preferredReciter)

  if (body.preferredTranslation !== undefined && preferredTranslation === null) {
    return NextResponse.json({ error: 'Traduction inconnue' }, { status: 400 })
  }
  if (body.preferredReciter !== undefined && preferredReciter === null) {
    return NextResponse.json({ error: 'Récitateur inconnu' }, { status: 400 })
  }

  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: {
      ...(preferredTranslation && { preferredTranslation }),
      ...(preferredReciter && { preferredReciter }),
    },
    select: SELECT,
  })

  return NextResponse.json(user)
}
