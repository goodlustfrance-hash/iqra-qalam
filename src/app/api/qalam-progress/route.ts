import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { jsonBody } from '@/lib/validate'
import { blankProgress, mergeProgress, validProgress } from '@/lib/qalam-progress'

export async function POST(req: Request) {
  const userId = (await getServerSession(authOptions))?.user?.id
  if (!userId) return NextResponse.json({}, { status: 401 })
  const body = await jsonBody(req)
  if (body?.preview === true && body.account === userId) {
    const row = await prisma.qalamProgress.findUnique({ where: { userId } })
    const { stars, steps } = row ? JSON.parse(row.payload) : blankProgress()
    return NextResponse.json({ stars, steps }, { headers: { 'Cache-Control': 'private, no-store' } })
  }
  if (!body || body.account !== userId || !validProgress(body.progress)) {
    return NextResponse.json({}, { status: 400 })
  }
  // Retry if another device updated this account between the read and write.
  for (let attempt = 0; attempt < 5; attempt++) {
    const row = await prisma.qalamProgress.findUnique({ where: { userId } })
    const merged = mergeProgress(row ? JSON.parse(row.payload) : blankProgress(), body.progress)
    const payload = JSON.stringify(merged)
    if (row) {
      if (row.payload !== payload) {
        const result = await prisma.qalamProgress.updateMany({
          where: { userId, revision: row.revision },
          data: { payload, revision: { increment: 1 } },
        })
        if (!result.count) continue
      }
    } else if (merged.stars.length || Object.keys(merged.steps).length || merged.pages) {
      try {
        await prisma.qalamProgress.create({ data: { userId, payload } })
      } catch (error) {
        if ((error as { code?: string }).code === 'P2002') continue
        throw error
      }
    }
    // Only send sheets the device has not yet acknowledged.
    const known = body.known as Record<string, unknown> | undefined
    if (merged.pages && known) {
      for (const [id, page] of Object.entries(merged.pages)) {
        if (known[id] === page.at && !body.progress.pages?.[id]) delete merged.pages[id]
      }
    }
    return NextResponse.json(merged, { headers: { 'Cache-Control': 'private, no-store' } })
  }
  return NextResponse.json({}, { status: 409 })
}
