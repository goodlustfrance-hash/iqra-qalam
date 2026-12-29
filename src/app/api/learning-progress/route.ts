import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { jsonBody } from '@/lib/validate'
import { emptyLearning, mergeLearning, validLearning } from '@/lib/learning-progress'

export async function POST(req: Request) {
  const userId = (await getServerSession(authOptions))?.user?.id
  if (!userId) return NextResponse.json({}, {status:401})
  const body = await jsonBody(req)
  if (!body || body.account !== userId || !validLearning(body.progress)) return NextResponse.json({}, {status:400})
  for (let attempt=0; attempt<5; attempt++) {
    const row = await prisma.learningProgress.findUnique({where:{userId}})
    const progress = mergeLearning(row ? JSON.parse(row.payload) : emptyLearning(),body.progress)
    const payload = JSON.stringify(progress)
    if (!row && payload !== JSON.stringify(emptyLearning())) {
      try {
        await prisma.learningProgress.create({data:{userId,payload}})
      } catch (error) {
        if ((error as { code?: string }).code === 'P2002') continue
        throw error
      }
    } else if (row && row.payload !== payload) {
      const result = await prisma.learningProgress.updateMany({
        where:{userId,revision:row.revision}, data:{payload,revision:{increment:1}},
      })
      if (!result.count) continue
    }
    return NextResponse.json(progress,{headers:{'Cache-Control':'private, no-store'}})
  }
  return NextResponse.json({}, {status:409})
}
