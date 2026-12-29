'use client'
import { useEffect, useRef, useState } from 'react'
import { useT } from '@/lib/i18n/context'
import { cn } from '@/lib/utils'
import { maxInk } from '@/lib/qalam-progress'

const colors = ['#14543f', '#b87511', '#7c4318', '#101828']
type Point = { x: number, y: number }
type Stroke = { points: Point[], color: string, size: number }
const W = 960, H = 600
// Fixed canvas coordinates, two base-36 digits per axis, independent of screen size.
function encode(value: number, limit: number) {
  return Math.max(0, Math.min(limit, Math.round(value))).toString(36).padStart(2, '0')
}
function pack(strokes: Stroke[]) {
  return strokes.map(s => colors.indexOf(s.color) + String(s.size).padStart(2, '0') +
    s.points.map(p => encode(p.x,W) + encode(p.y,H)).join('')).join('.')
}
function unpack(ink: string): Stroke[] {
  if (!ink) return []
  return ink.split('.').map(s => {
    const points = []
    for (let i=3; i<s.length; i+=4) {
      points.push({ x: parseInt(s.slice(i,i+2),36), y: parseInt(s.slice(i+2,i+4),36) })
    }
    return { color: colors[Number(s[0])], size: Number(s.slice(1,3)), points }
  })
}
const tool = 'rounded-xl border border-primary-300 px-3 py-2 text-sm font-semibold disabled:opacity-40 dark:border-primary-600'

function line(ctx: CanvasRenderingContext2D, stroke: Stroke) {
  const { points, size, color } = stroke
  ctx.lineWidth = size
  ctx.strokeStyle = color
  ctx.lineCap = ctx.lineJoin = 'round'
  ctx.beginPath()
  ctx.moveTo(points[0].x, points[0].y)
  for (const p of points) ctx.lineTo(p.x, p.y)
  if (points.length === 1) ctx.lineTo(points[0].x + 0.1, points[0].y)
  ctx.stroke()
}

// Compare the two ink masks in both directions with a small tolerance for a finger.
function compare(guide: HTMLCanvasElement, writing: HTMLCanvasElement) {
  function mask(layer: HTMLCanvasElement) {
    const small = document.createElement('canvas')
    small.width = 160
    small.height = 100
    const ctx = small.getContext('2d')!
    ctx.drawImage(layer, 0, 0, 160, 100)
    const pixels = ctx.getImageData(0, 0, 160, 100).data
    const ink: number[] = []
    const near = new Set<number>()
    for (let i = 0; i < pixels.length / 4; i++) {
      if (pixels[i * 4 + 3] < 30) continue
      ink.push(i)
      for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
        if (x*x + y*y <= 16) near.add(i + y*160 + x)
      }
    }
    return { ink, near }
  }
  const a = mask(guide), b = mask(writing)
  const coverage = a.ink.filter(n => b.near.has(n)).length / Math.max(a.ink.length, 1)
  const precision = b.ink.filter(n => a.near.has(n)).length / Math.max(b.ink.length, 1)
  return { coverage, precision, ink: b.near }
}

export function CalligraphyCanvas({ guideLetter, paths, onSuccess, ink, onInk }: {
  guideLetter: string, paths?: string[], onSuccess: () => void
  ink: string, onInk: (value: string) => void
}) {
  const { t } = useT()
  const guide = useRef<HTMLCanvasElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const strokes = useRef<Stroke[]>([])
  const pointer = useRef<number | null>(null)
  const [brush, setBrush] = useState(paths ? 24 : 12)
  const [color, setColor] = useState(colors[0])
  const [visible, setVisible] = useState(true)
  const [used, setUsed] = useState(false)
  const [demo, setDemo] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [passed, setPassed] = useState(false)
  const [step, setStep] = useState(0)

  useEffect(() => {
    const layer = guide.current!
    const ctx = layer.getContext('2d')!
    const render = () => {
      ctx.clearRect(0, 0, W, H)
      ctx.save()
      ctx.fillStyle = ctx.strokeStyle = '#876320'
      if (paths) {
        ctx.scale(3, 3)
        ctx.lineCap = ctx.lineJoin = 'round'
        ctx.lineWidth = 8
        for (const d of paths) ctx.stroke(new Path2D(d))
      } else {
        const family = getComputedStyle(layer).fontFamily
        ctx.direction = 'rtl'
        ctx.textAlign = 'center'
        ctx.font = '210px ' + family
        const size = Math.min(210, 210 * (W - 110) / Math.max(1, ctx.measureText(guideLetter).width))
        ctx.font = size + 'px ' + family
        ctx.fillText(guideLetter, W / 2, 378)
      }
      ctx.restore()
    }
    render()
    let mounted = true
    document.fonts.ready.then(() => { if (mounted) render() })
    return () => { mounted = false }
  }, [guideLetter, paths])

  function redraw() {
    const ctx = canvas.current!.getContext('2d')!
    ctx.clearRect(0, 0, W, H)
    for (const stroke of strokes.current) line(ctx, stroke)
    setUsed(strokes.current.length > 0)
    setFeedback('')
    setPassed(false)
  }

  useEffect(() => {
    if (pointer.current !== null) return
    strokes.current = unpack(ink)
    redraw()
  }, [ink])

  function commit() {
    const value = pack(strokes.current)
    if (value.length > maxInk) {
      strokes.current = unpack(ink)
      redraw()
      setFeedback('Feuille pleine. Le dernier geste n’a pas été ajouté. Annule un geste pour faire de la place.')
      return
    }
    redraw()
    onInk(value)
  }

  useEffect(() => {
    if (!demo || !paths) return
    const ctx = canvas.current!.getContext('2d')!
    const curves = paths.map(d => {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      path.setAttribute('d', d)
      return path
    })
    let frame = 0, index = 0, start = performance.now()
    const draw = (time: number) => {
      const curve = curves[index]
      const length = curve.getTotalLength()
      const duration = Math.max(450, length * 10)
      const progress = Math.min(1, (time - start) / duration)
      ctx.clearRect(0, 0, W, H)
      ctx.save()
      ctx.scale(3, 3)
      ctx.lineWidth = 8
      ctx.lineCap = ctx.lineJoin = 'round'
      ctx.strokeStyle = '#14543f'
      for (let i = 0; i < index; i++) ctx.stroke(new Path2D(paths[i]))
      ctx.setLineDash([Math.max(.1, length * progress), length + 5])
      ctx.stroke(new Path2D(paths[index]))
      const point = curve.getPointAtLength(length * progress)
      ctx.beginPath()
      ctx.arc(point.x, point.y, 6, 0, Math.PI * 2)
      ctx.fillStyle = '#e19b23'
      ctx.fill()
      ctx.restore()
      if (time - start > duration + 450) {
        index++
        if (index === paths.length) { setDemo(false); return }
        setStep(index)
        start = time
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      ctx.clearRect(0, 0, W, H)
      for (const stroke of strokes.current) line(ctx, stroke)
    }
  }, [demo, paths])

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }
  }
  function down(e: React.PointerEvent<HTMLCanvasElement>) {
    if (demo || pointer.current !== null || e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pointer.current = e.pointerId
    const stroke = { color, size: brush, points: [point(e)] }
    strokes.current.push(stroke)
    line(e.currentTarget.getContext('2d')!, stroke)
    setUsed(true)
    setFeedback('')
    setPassed(false)
  }
  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (pointer.current !== e.pointerId) return
    const stroke = strokes.current[strokes.current.length - 1]
    if (!stroke) return
    const p = point(e), last = stroke.points[stroke.points.length - 1]
    if (Math.hypot(p.x-last.x, p.y-last.y) < 1.5) return
    stroke.points.push(p)
    line(e.currentTarget.getContext('2d')!, { ...stroke, points: stroke.points.slice(-2) })
  }
  function check() {
    const { coverage, precision, ink } = compare(guide.current!, canvas.current!)
    const missingDot = paths?.some(d => {
      if (!d.endsWith('l1 1')) return false
      const [x, y] = d.slice(1).split('l')[0].split(' ').map(Number)
      return !ink.has(Math.round(y/2)*160 + Math.round(x/2))
    })
    const success = coverage >= .79 && precision >= .78 && !missingDot
    setPassed(success)
    if (success) onSuccess()
    else setVisible(true)
    setFeedback(success ? '★ Bravo ! Ton tracé suit bien le modèle.' : precision < .78
      ? 'Rapproche tes traits du modèle. Tu peux annuler le dernier geste.'
      : missingDot && coverage > .55 ? 'Vérifie les points de la lettre. Touche la feuille pour ajouter un point.'
      : 'Continue sur les parties dorées du modèle.')
  }
  function download() {
    const image = document.createElement('canvas')
    image.width = W
    image.height = H
    const ctx = image.getContext('2d')!
    ctx.fillStyle = '#fffcf4'
    ctx.fillRect(0, 0, W, H)
    ctx.drawImage(canvas.current!, 0, 0)
    const link = document.createElement('a')
    link.download = 'qalam.png'
    link.href = image.toDataURL()
    link.click()
  }

  return <div>
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      {paths && <button className={tool} onClick={() => { setDemo(!demo); setStep(0) }}>
        {demo ? '■ Arrêter' : '▶ Voir le geste'}
      </button>}
      <label className="flex items-center gap-2 text-sm font-medium">
        <input type="checkbox" checked={visible} onChange={e => setVisible(e.target.checked)} className="accent-primary-700" />
        Afficher le modèle
      </label>
      <button className={tool} disabled={demo || !used} onClick={() => { strokes.current.pop(); commit() }}>↶ Annuler</button>
    </div>
    <div className="relative mx-auto max-w-2xl overflow-hidden rounded-2xl border border-amber-200 bg-[#fffcf4]">
      <div className="absolute inset-x-0 top-[24%] border-t border-dashed border-amber-800/20" />
      <div className="absolute inset-x-0 top-[63%] border-t border-emerald-800/40" />
      <div className="absolute inset-x-0 top-[86%] border-t border-dashed border-amber-800/20" />
      <span className="absolute left-3 top-2 text-xs font-semibold text-primary-700">{demo ? 'Geste ' + (step + 1) + ' / ' + paths?.length : '← De droite à gauche'}</span>
      <canvas ref={guide} aria-hidden width={W} height={H} className={cn('absolute inset-0 w-full font-arabic',visible || demo ? 'opacity-[.35]' : 'opacity-0')} />
      <canvas ref={canvas} width={W} height={H} aria-label="Feuille d’écriture arabe" className="relative block w-full touch-none cursor-crosshair"
        onPointerDown={down} onPointerMove={move} onLostPointerCapture={e => {
          if (pointer.current === e.pointerId) { pointer.current = null; commit() }
        }} />
    </div>
    <div className="mt-3 flex flex-wrap items-center gap-2">
      <button className="grow rounded-xl bg-primary-700 px-4 py-3 text-sm font-semibold text-white disabled:opacity-50 dark:bg-gold-400 dark:text-primary-950" disabled={!used || demo} onClick={check}>Vérifier mon tracé</button>
      <button className={tool} disabled={!used || demo} onClick={() => { strokes.current = []; commit() }}>{t('qalam.erase')}</button>
    </div>
    <p role="status" className={cn('mt-2 text-sm', passed && 'font-bold text-emerald-700 dark:text-emerald-300')}>{feedback}</p>
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer font-medium">Stylo et téléchargement</summary>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <label>{t('qalam.thickness')} <input type="range" min={4} max={40} value={brush} onChange={e => setBrush(Number(e.target.value))} className="w-24 align-middle" /></label>
        <div className="flex gap-2">{colors.map((c,i) => <button key={c} aria-pressed={color===c} onClick={() => setColor(c)} style={{backgroundColor:c}}
          className={cn('h-8 w-8 rounded-full border border-white',color===c && 'ring-2 ring-gold-500')} aria-label={['Vert','Ocre','Brun','Noir'][i]} />)}</div>
        <button className={tool} disabled={!used || demo} onClick={download}>{t('qalam.download')}</button>
      </div>
    </details>
  </div>
}
