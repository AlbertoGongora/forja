import { useEffect, useMemo, useState } from 'react'
import { useApp } from '../store'
import { Win } from '../ui'
import { db } from '../db'
import { Sprite } from '../sprites'
import { CHAPTERS, MEMORIES, NEXT_TEASER, type Chapter, type Ctx, type Line } from '../engine/story'
import { className } from '../engine/battle'
import { effective } from '../engine/program'
import { daysBetween, today } from '../engine/dates'
import { weightTrend } from '../engine/nutrition'

const ZONE: Record<string, string> = { Hombro: 'el hombro', 'Codo y muñeca': 'el codo', Espalda: 'la espalda', Cadera: 'la cadera', Rodilla: 'la rodilla', 'Tobillo y pie': 'el tobillo' }

export function useStoryCtx(): Ctx {
  const { profile: p, game, sessions, body, story } = useApp()
  return useMemo(() => {
    let best: Ctx['best']
    for (const s of sessions.filter((x) => x.status === 'hecha'))
      for (const b of s.blocks)
        if (b.kind === 'fuerza')
          for (const st of b.sets) if (st.done && st.weight > (best?.kg ?? 0)) best = { exercise: b.exerciseId, kg: st.weight }
    const t = weightTrend(body)
    return {
      name: p.name,
      g: (m: string, f: string) => (p.sex === 'm' ? f : m),
      cls: className(p),
      level: game.level,
      stats: game.stats,
      sessions: sessions.filter((s) => s.status === 'hecha').length,
      weeks: Math.max(0, Math.floor(daysBetween(p.createdAt ?? p.programStart, today()) / 7)),
      best: best ? { exercise: best.exercise.replace(/-/g, ' '), kg: best.kg } : undefined,
      lostKg: t.length ? Math.round((p.startWeightKg - t[t.length - 1].trend) * 10) / 10 : 0,
      streak: game.streak,
      dietOk: Object.values(game.dietDays).filter((d) => d.ok).length,
      injuries: [...new Set(effective(p).injuries.map((i) => ZONE[i.zone] ?? i.zone.toLowerCase()))],
      trophies: game.trophies.length,
      lastBoss: game.trophies[0]?.name.replace('Trofeo: ', ''),
      flags: story.flags,
    }
  }, [p, game, sessions, body, story])
}

export function useNextChapter() {
  const { story } = useApp()
  const ctx = useStoryCtx()
  return CHAPTERS.find((c) => !story.done.includes(c.id) && c.unlock(ctx)) ?? null
}

// Lector estilo JRPG: retrato, nombre y texto que se escribe solo
export function StoryReader({ chapter, onClose }: { chapter: Chapter; onClose: () => void }) {
  const { story, profile: p, toast, checkpoint } = useApp()
  const ctx0 = useStoryCtx()
  const [flags, setFlags] = useState<Record<string, boolean>>({ ...story.flags })
  const [log, setLog] = useState(story.log)
  const ctx = { ...ctx0, flags }
  const [sceneId, setSceneId] = useState(chapter.start)
  const [i, setI] = useState(0)
  const [shown, setShown] = useState(0)
  const scene = chapter.scenes[sceneId]
  const lines: Line[] = useMemo(() => scene.lines(ctx), [sceneId])
  const line = lines[i]
  const full = shown >= line.text.length
  const lastLine = i >= lines.length - 1

  useEffect(() => {
    setShown(0)
    const id = window.setInterval(() => setShown((n) => { if (n >= line.text.length) { clearInterval(id); return n } return n + 2 }), 18)
    return () => clearInterval(id)
  }, [sceneId, i])

  const finish = async () => {
    const done = [...new Set([...story.done, chapter.id])]
    await db.meta.put({ key: 'story', value: { done, flags, log } })
    await db.profile.update('me', { xpBonus: (p.xpBonus ?? 0) + chapter.xp })
    toast(`📜 ${chapter.num} completado · +${chapter.xp} XP`)
    checkpoint()
    onClose()
  }

  const advance = () => {
    if (!full) { setShown(line.text.length); return }
    if (!lastLine) { setI(i + 1); return }
    if (scene.choices) return
    if (scene.end) { finish(); return }
    if (scene.next) { setSceneId(scene.next); setI(0) }
  }

  const choose = (next: string, set?: string, label?: string) => {
    if (set) setFlags({ ...flags, [set]: true })
    setLog([...log, { chapter: chapter.id, choice: label ?? next }])
    setSceneId(next); setI(0)
  }

  return (
    <div className="overlay" style={{ alignItems: 'flex-end', padding: 0 }} onClick={advance}>
      <div style={{ width: '100%', maxWidth: 520, padding: 12, paddingBottom: 'calc(12px + env(safe-area-inset-bottom))' }} onClick={(e) => { e.stopPropagation(); advance() }}>
        <div className="win center" style={{ padding: '6px 10px', marginBottom: 8 }}>
          <span className="sub small">{chapter.num} · </span><b className="gold small">{chapter.title}</b>
          <button className="btn sm ghost" style={{ float: 'right', padding: '0 8px' }} onClick={(e) => { e.stopPropagation(); onClose() }}>✕</button>
        </div>
        <div className="win" style={{ minHeight: 150 }}>
          <div className="row" style={{ alignItems: 'flex-start', gap: 10 }}>
            {line.sprite && <div style={{ background: 'linear-gradient(180deg,#24407a,#2f5a34)', border: '1px solid #8f97d6', borderRadius: 4, padding: 3, flex: 'none' }}><Sprite name={line.sprite} size={60} /></div>}
            <div className="grow">
              {line.who && <div className="gold" style={{ fontWeight: 800, marginBottom: 4 }}>{line.who}</div>}
              <div style={{ lineHeight: 1.55, fontStyle: line.who ? 'normal' : 'italic' }}>{line.text.slice(0, shown)}</div>
            </div>
          </div>
          {full && lastLine && scene.choices ? (
            <div className="col mt" onClick={(e) => e.stopPropagation()}>
              {scene.choices.filter((c) => !c.cond || c.cond(ctx)).map((c) => (
                <button key={c.label} className="btn ghost" style={{ textAlign: 'left' }} onClick={() => choose(c.next, c.set, c.label)}><span className="cursor">{c.label}</span></button>
              ))}
            </div>
          ) : (
            <div className="sub small" style={{ textAlign: 'right', marginTop: 8 }}>{full ? (lastLine && scene.end ? '▼ Terminar' : '▼') : ''}</div>
          )}
        </div>
      </div>
    </div>
  )
}

// Panel en Héroe → Historia
export function StoryPanel() {
  const { story, game } = useApp()
  const ctx = useStoryCtx()
  const [open, setOpen] = useState<Chapter | null>(null)
  return (
    <>
      <Win title="📜 Las Cuatro Llamas">
        <div className="sub small">Tu historia avanza con lo que haces de verdad. Lo que entrenas, comes y decides cambia lo que pasa.</div>
        {CHAPTERS.map((c) => {
          const done = story.done.includes(c.id)
          const avail = c.unlock(ctx)
          return (
            <div key={c.id} className="item row between" style={{ opacity: avail || done ? 1 : 0.5 }}>
              <div>
                <div className="small sub">{c.num}</div>
                <b>{avail || done ? c.title : '???'}</b>
                <div className="sub small">{done ? '✔ Completado' : avail ? `Disponible · +${c.xp} XP` : `🔒 ${c.requirement}`}</div>
              </div>
              {(avail || done) && <button className={`btn sm ${done ? 'ghost' : 'gold'}`} onClick={() => setOpen(c)}>{done ? 'Releer' : 'Jugar'}</button>}
            </div>
          )
        })}
        <div className="item" style={{ opacity: 0.5 }}>
          <div className="small sub">{NEXT_TEASER.num}</div>
          <b>{NEXT_TEASER.title}</b>
          <div className="sub small">{NEXT_TEASER.note}</div>
        </div>
      </Win>
      <Win title={`💭 Recuerdos ${Math.min(game.trophies.length, MEMORIES.length)}/${MEMORIES.length}`}>
        <div className="sub small">Cada jefe del viernes que derrotas te devuelve un fragmento de memoria.</div>
        {MEMORIES.map((m, i) => (
          <div key={i} className="item small" style={{ fontStyle: 'italic', color: i < game.trophies.length ? 'var(--mp)' : 'var(--muted)' }}>
            {i < game.trophies.length ? `«${m}»` : '· · · (recuerdo bloqueado)'}
          </div>
        ))}
      </Win>
      {open && <StoryReader chapter={open} onClose={() => setOpen(null)} />}
    </>
  )
}

// Tarjeta en Hoy cuando hay capítulo nuevo
export function NewChapterCard() {
  const next = useNextChapter()
  const [open, setOpen] = useState(false)
  if (!next) return null
  return (
    <>
      <Win title="📜 Nuevo capítulo">
        <div className="row between">
          <div><div className="sub small">{next.num}</div><b>{next.title}</b></div>
          <button className="btn sm gold" onClick={() => setOpen(true)}>Jugar</button>
        </div>
      </Win>
      {open && <StoryReader chapter={next} onClose={() => setOpen(false)} />}
    </>
  )
}
