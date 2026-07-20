'use client'
import { useRef, useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

const COLORS = ['#215b43', '#eab52c', '#7c4318', '#000000']

export function CalligraphyCanvas({ guideLetter }: { guideLetter: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [brushSize, setBrushSize] = useState(12)
  const [brushColor, setBrushColor] = useState(COLORS[0])
  const [showGuide, setShowGuide] = useState(true)
  const lastPoint = useRef<{ x: number; y: number } | null>(null)

  const drawGuide = useCallback(
    (ctx: CanvasRenderingContext2D, w: number, h: number) => {
      if (!showGuide) return
      ctx.save()
      ctx.font = `${Math.min(w, h) * 0.7}px "Amiri", "Scheherazade New", serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = 'rgba(228, 190, 116, 0.30)'
      ctx.fillText(guideLetter, w / 2, h / 2)
      ctx.restore()
    },
    [guideLetter, showGuide]
  )

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    drawGuide(ctx, canvas.width, canvas.height)
  }, [drawGuide])

  useEffect(() => {
    clearCanvas()
  }, [clearCanvas])

  function getPos(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    }
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.preventDefault()
    ;(e.target as HTMLCanvasElement).setPointerCapture(e.pointerId)
    setIsDrawing(true)
    const p = getPos(e)
    lastPoint.current = p
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    ctx.beginPath()
    ctx.arc(p.x, p.y, brushSize / 2, 0, Math.PI * 2)
    ctx.fillStyle = brushColor
    ctx.fill()
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!isDrawing || !lastPoint.current) return
    e.preventDefault()
    const p = getPos(e)
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    ctx.beginPath()
    ctx.moveTo(lastPoint.current.x, lastPoint.current.y)
    ctx.lineTo(p.x, p.y)
    ctx.strokeStyle = brushColor
    ctx.lineWidth = brushSize
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.stroke()
    lastPoint.current = p
  }

  function handlePointerUp() {
    setIsDrawing(false)
    lastPoint.current = null
  }

  function handleDownload() {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `qalam-${guideLetter}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={800}
        height={800}
        className="aspect-square w-full touch-none rounded-xl border border-parchment-300 bg-parchment-50 shadow-sm dark:border-primary-800 dark:bg-parchment-100"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
      />

      <div className="mt-4 flex flex-wrap items-center gap-4 rounded-xl border border-parchment-200 bg-white/60 p-4 dark:border-primary-800 dark:bg-primary-900/50">
        <label className="flex items-center gap-2 text-sm text-primary-700 dark:text-parchment-100">
          <span className="font-medium">Épaisseur</span>
          <input
            type="range"
            min={2}
            max={40}
            value={brushSize}
            onChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
            className="w-32 accent-primary-700 dark:accent-gold-500"
          />
          <span className="w-6 text-xs text-primary-600 dark:text-parchment-200">{brushSize}</span>
        </label>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-primary-700 dark:text-parchment-100">Couleur</span>
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setBrushColor(c)}
              className={cn(
                'h-8 w-8 rounded-full border-2 transition',
                brushColor === c
                  ? 'scale-110 border-primary-800 dark:border-gold-400'
                  : 'border-parchment-300 dark:border-primary-700'
              )}
              style={{ backgroundColor: c }}
              aria-label={`Couleur ${c}`}
            />
          ))}
        </div>

        <label className="flex items-center gap-2 text-sm text-primary-700 dark:text-parchment-100">
          <input
            type="checkbox"
            checked={showGuide}
            onChange={(e) => setShowGuide(e.target.checked)}
            className="rounded accent-primary-700 dark:accent-gold-500"
          />
          <span className="font-medium">Guide</span>
        </label>

        <div className="ml-auto flex gap-2">
          <button
            onClick={clearCanvas}
            className="rounded-lg border border-parchment-300 bg-white px-4 py-2 text-sm font-medium text-primary-700 transition hover:bg-parchment-50 dark:border-primary-700 dark:bg-primary-900 dark:text-parchment-100 dark:hover:bg-primary-800"
          >
            Effacer
          </button>
          <button
            onClick={handleDownload}
            className="rounded-lg bg-primary-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-800 dark:bg-gold-500 dark:text-primary-950 dark:hover:bg-gold-400"
          >
            ⬇ Télécharger
          </button>
        </div>
      </div>
    </div>
  )
}