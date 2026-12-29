import type { CitadelleWord } from '@/lib/citadelle'

/**
 * Un fichier contient jusqu'à 32 mots de Hamed, séparés par des silences.
 * Web Audio permet de jouer exactement un extrait, même en arrière-plan.
 * On ne décode que les fichiers utiles et on borne la mémoire sur mobile.
 */
export class WordAudio {
  private context: AudioContext | null = null
  private source: AudioBufferSourceNode | null = null
  private buffers = new Map<number, Promise<AudioBuffer>>()
  private generation = 0

  private load(ctx: AudioContext, file: number) {
    const existing = this.buffers.get(file)
    if (existing) return existing
    if (this.buffers.size >= 3) this.buffers.delete(this.buffers.keys().next().value!)
    const buffer = fetch(`/citadelle/hamed/${file}.mp3`)
      .then(response => {
        if (!response.ok) throw new Error('Audio indisponible')
        return response.arrayBuffer()
      })
      .then(data => ctx.decodeAudioData(data))
      .catch(error => {
        this.buffers.delete(file)
        throw error
      })
    this.buffers.set(file, buffer)
    return buffer
  }

  stop() {
    this.generation++
    if (this.source) {
      this.source.onended = null
      this.source.stop()
      this.source.disconnect()
      this.source = null
    }
  }

  dispose() {
    this.stop()
    this.buffers.clear()
    void this.context?.close()
    this.context = null
  }

  async play(words: CitadelleWord[], start: number, sequence: boolean,
    highlight: (index: number) => void, finish: (failed: boolean) => void) {
    this.stop()
    const generation = this.generation
    try {
      const ctx = this.context ??= new AudioContext({ sampleRate: 24000 })
      await ctx.resume()
      const advance = async (index: number) => {
        if (generation !== this.generation) return
        try {
          const [file, from, to] = words[index].clip
          const buffer = await this.load(ctx, file)
          if (generation !== this.generation) return
          const source = ctx.createBufferSource()
          this.source = source
          source.buffer = buffer
          source.connect(ctx.destination)
          const next = sequence && words[index + 1]
          source.onended = () => {
            source.disconnect()
            if (generation !== this.generation) return
            this.source = null
            if (next) void advance(index + 1)
            else finish(false)
          }
          source.start(0, from / 1000, (to - from) / 1000)
          highlight(index)
          if (next) void this.load(ctx, next.clip[0]).catch(() => {})
        } catch {
          if (generation === this.generation) finish(true)
        }
      }
      await advance(start)
    } catch {
      if (generation === this.generation) finish(true)
    }
  }
}
