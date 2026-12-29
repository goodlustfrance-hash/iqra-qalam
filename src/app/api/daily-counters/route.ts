import { getServerSession } from 'next-auth'
import { NextResponse } from 'next/server'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { jsonBody } from '@/lib/validate'
import { applyChange, type Change, type Values } from '@/lib/dailyCounters'

type Payload = { values: Values, seen: Record<string, number> }
const invalid = () => NextResponse.json({ error: 'Données invalides' }, { status: 400 })

function valid(op: Change, scope: string) {
  if (!op || typeof op.field !== 'string' || !Number.isSafeInteger(op.seq) || op.seq < 1 ||
      !Number.isSafeInteger(op.value) || op.value < 0 || op.value > 1000000 ||
      !['set', 'add', 'import'].includes(op.mode)) return false
  if (op.field === 'evening') return op.value <= 1
  return scope === 'mathourat'
    ? /^(morning|evening|reading)(Index|\d{1,2})$/.test(op.field)
    : /^\d{1,3}-(morning|evening|reading|day|session)-(short|\d-(null|\d{1,3}))$/.test(op.field)
}

export async function POST(req: Request) {
  const userId = (await getServerSession(authOptions))?.user?.id
  if (!userId) return NextResponse.json({}, { status: 401 })
  const body = await jsonBody(req)
  if (!body || body.account !== userId) return invalid()
  const { day, scope, device, changes } = body
  if (typeof day !== 'string' || !/^\d{4}-\d\d-\d\d$/.test(day) ||
      !(Math.abs(Date.parse(day) + 43200000 - Date.now()) < 36 * 3600000) ||
      typeof scope !== 'string' || !/^(mathourat|citadelle:[1-9]\d{0,2})$/.test(scope) ||
      typeof device !== 'string' || !/^[a-f0-9]{32}$/.test(device) ||
      !Array.isArray(changes) || changes.length > 200 ||
      !changes.every(op => valid(op, scope))) return invalid()

  const id = { userId, day, scope }
  const where = { userId_day_scope: id }
  // Compare revisions so concurrent increments from different devices are merged.
  for (let attempt = 0; attempt < 5; attempt++) {
    const row = await prisma.dailyCounter.findUnique({ where })
    const payload: Payload = row ? JSON.parse(row.payload) : { values: {}, seen: {} }
    const previous = payload.seen[device] ?? 0
    let seq = previous
    for (const op of changes as Change[]) {
      if (op.seq <= seq) continue
      if (op.seq !== seq + 1) return invalid()
      applyChange(payload.values, op)
      seq = op.seq
    }
    const revision = row?.revision ?? 0
    if (seq === previous) return NextResponse.json({ values: payload.values, seq, revision })
    payload.seen[device] = seq
    const data = { revision: revision + 1, payload: JSON.stringify(payload) }
    if (row) {
      const result = await prisma.dailyCounter.updateMany({ where: { ...id, revision }, data })
      if (!result.count) continue
    } else {
      try {
        await prisma.dailyCounter.create({ data: { ...id, ...data } })
      } catch (error) {
        if ((error as { code?: string }).code === 'P2002') continue
        throw error
      }
      const cutoff = new Date(Date.now() - 48 * 3600000).toISOString().slice(0, 10)
      await prisma.dailyCounter.deleteMany({ where: { userId, day: { lt: cutoff } } })
    }
    return NextResponse.json({ values: payload.values, seq, revision: data.revision })
  }
  return NextResponse.json({}, { status: 409 })
}
