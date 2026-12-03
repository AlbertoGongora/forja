import { useEffect, useRef, useState } from 'react'

// ===== Cronómetros: pitido, vibración y pantalla siempre encendida =====

let ctx: AudioContext | null = null
export function beep(times = 3) {
  try {
    ctx ??= new (window.AudioContext || (window as any).webkitAudioContext)()
    for (let i = 0; i < times; i++) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.frequency.value = i === times - 1 ? 1320 : 880
      o.connect(g); g.connect(ctx.destination)
      const t = ctx.currentTime + i * 0.28
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.35, t + 0.02)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22)
      o.start(t); o.stop(t + 0.24)
    }
  } catch {}
  try { navigator.vibrate?.([250, 120, 250, 120, 400]) } catch {}
}

// Mantiene la pantalla encendida mientras el componente esté montado
export function useWakeLock(active = true) {
  useEffect(() => {
    if (!active) return
    let lock: any = null
    const request = async () => { try { lock = await (navigator as any).wakeLock?.request('screen') } catch {} }
    request()
    const onVis = () => { if (document.visibilityState === 'visible') request() }
    document.addEventListener('visibilitychange', onVis)
    return () => { document.removeEventListener('visibilitychange', onVis); try { lock?.release() } catch {} }
  }, [active])
}

export const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`

// Cuenta atrás reutilizable. El tiempo se calcula con la hora real, así no se desfasa si el móvil va lento.
export function Countdown({ seconds, label, onDone, onStop, small = false }: {
  seconds: number; label?: string; small?: boolean
  onDone?: () => void
  onStop?: (elapsed: number) => void // al pararlo antes de tiempo, cuánto se hizo
}) {
  const [left, setLeft] = useState(seconds)
  const [running, setRunning] = useState(false)
  const endRef = useRef(0)
  const startedWith = useRef(seconds)
  useEffect(() => { if (!running) setLeft(seconds) }, [seconds])
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => {
      const l = Math.ceil((endRef.current - Date.now()) / 1000)
      if (l <= 0) { clearInterval(id); setLeft(0); setRunning(false); beep(); onDone?.() }
      else setLeft(l)
    }, 250)
    return () => clearInterval(id)
  }, [running])
  const start = () => { startedWith.current = left || seconds; endRef.current = Date.now() + (left || seconds) * 1000; if (!left) setLeft(seconds); setRunning(true); try { ctx ??= new AudioContext() } catch {} }
  const pause = () => { setRunning(false) }
  const reset = () => { setRunning(false); setLeft(seconds) }
  const pct = 100 - (left / seconds) * 100
  return (
    <div className={`timer ${small ? 'small' : ''} ${running ? 'run' : ''}`} onClick={(e) => e.stopPropagation()}>
      <button className="timer-main" onClick={running ? pause : start} aria-label={running ? 'Pausar' : 'Iniciar'}>
        <span className="timer-bar" style={{ width: `${pct}%` }} />
        <span className="timer-txt">{running ? '⏸' : '▶'} {mmss(left)}{label ? ` · ${label}` : ''}</span>
      </button>
      {(left !== seconds || running) && (
        <>
          {onStop && <button className="btn sm ghost" onClick={() => { const el = seconds - left; reset(); onStop(el) }} aria-label="Terminar y guardar">✔</button>}
          <button className="btn sm ghost" onClick={reset} aria-label="Reiniciar">↺</button>
        </>
      )}
    </div>
  )
}

// Cronómetro ascendente (duración de la sesión)
export function Elapsed({ since }: { since: number }) {
  const [, tick] = useState(0)
  useEffect(() => { const id = window.setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(id) }, [])
  const s = Math.floor((Date.now() - since) / 1000)
  return <span className="mono">⏱ {s >= 3600 ? `${Math.floor(s / 3600)}:` : ''}{mmss(s % 3600)}</span>
}

// "30 s/lado" → 30 s × 2 · "5-8 min" → 8 min · "30-45 s" → 45 s
export function parseDuration(txt: string): { sec: number; sides: number } | null {
  const sides = /lado/.test(txt) ? 2 : 1
  const m = txt.match(/(\d+)(?:\s*-\s*(\d+))?\s*(s|seg|min)\b/)
  if (!m) return null
  const n = Number(m[2] ?? m[1])
  return { sec: m[3] === 'min' ? n * 60 : n, sides }
}

// Minutos en un paso de receta: "hornea 20 min", "10-12 min"
export function stepMinutes(txt: string): number | null {
  const m = txt.match(/(\d+)(?:\s*-\s*(\d+))?\s*min/)
  return m ? Number(m[2] ?? m[1]) : null
}
