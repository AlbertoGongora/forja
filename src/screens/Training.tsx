import { Select } from '../Pickers'
import { ActivityPanel } from './Sports'
import { useEffect, useState } from 'react'
import { useApp } from '../store'
import { Win, ensureSession, KIND_ICON } from '../ui'
import { addDays, dayShort, fmt, mondayOf, today, parse } from '../engine/dates'
import { cooldownDetail, dayType, effective, extraBlock, isBlockDone, phaseFor, planSession, weekNumber } from '../engine/program'
import { EX, EXERCISES } from '../engine/exercises'
import { Grimoire } from './Grimoire'
import { Countdown, Elapsed, beep, parseDuration, useWakeLock } from '../timer'
import { db } from '../db'
import type { Block, Joint, MetconBlock, Session, StrengthBlock } from '../types'

export function Training({ initialDate }: { initialDate?: string }) {
  const { profile: p, sessions } = useApp()
  const [sel, setSel] = useState(initialDate ?? today())
  const ws = mondayOf(sel)
  const firstWs = mondayOf(p.createdAt ?? p.programStart) // no se puede ir antes de la semana en la que empezaste
  const week = weekNumber(p, sel)
  const ph = phaseFor(week)
  const saved = sessions.find((s) => s.date === sel)
  const planned = saved ?? planSession(p, sel, sessions)
  const [book, setBook] = useState(false)

  return (
    <>
      {book && <Grimoire onClose={() => setBook(false)} />}
      <Win title={`Semana ${week}`} right={<div className="row"><button className="btn sm ghost" disabled={ws <= firstWs} onClick={() => setSel(addDays(sel, -7))}>◀</button><button className="btn sm ghost" onClick={() => setSel(today())}>Hoy</button><button className="btn sm ghost" onClick={() => setSel(addDays(sel, 7))}>▶</button></div>}>
        <div className="sub small">Fase <span className="gold">{ph.name}</span> · {ph.desc}</div>
        {effective(p).injuries.length > 0 && (
          <details className="mt">
            <summary className="small">🩹 Adaptado a: <span className="gold">{effective(p).injuries.map((i) => i.name).join(', ')}</span></summary>
            {effective(p).injuries.map((i) => <div key={i.id} className="sub small" style={{ marginTop: 4 }}>• <b>{i.name}:</b> {i.tip}</div>)}
          </details>
        )}
        <button className="btn ghost sm block mt" onClick={() => setBook(true)}>📖 Grimorio: los métodos que usa tu programa</button>
        <div className="week mt">
          {[0, 1, 2, 3, 4, 5, 6].filter((i) => addDays(ws, i) >= (p.createdAt ?? p.programStart)).map((i) => {
            const d = addDays(ws, i)
            const t = dayType(p, d).type
            const s = sessions.find((x) => x.date === d)
            return (
              <button key={d} className={`${d === sel ? 'sel' : ''} ${s?.status === 'hecha' ? 'done' : ''}`} onClick={() => setSel(d)}>
                <span className="sub">{dayShort(d)}</span>
                <b>{s?.status === 'hecha' ? '✔' : KIND_ICON[t]}</b>
                <span className="sub">{fmt(d)}</span>
              </button>
            )
          })}
        </div>
      </Win>
      {!planned && <Win><div className="sub">Descanso. Si te apetece: paseo de 30 min. Si haces otro deporte, regístralo abajo en «Actividad libre».</div></Win>}
      {planned && !saved && (
        <Win title={planned.title}>
          <div className="sub small">Vista previa. Al empezar se guarda y puedes registrar cada serie.</div>
          {planned.blocks.map((b, i) => <Preview key={i} b={b} />)}
          <button className="btn gold block mt" disabled={sel > today()} onClick={() => ensureSession(p, sel, sessions)}>
            {sel > today() ? 'Disponible ese día' : '⚔️ Empezar sesión'}
          </button>
        </Win>
      )}
      {saved && <Logger s={saved} />}
      {sel <= today() && <ActivityPanel date={sel} />}
    </>
  )
}

function Preview({ b }: { b: Block }) {
  const ex = EX[b.exerciseId]
  const [open, setOpen] = useState(false)
  return (
    <div className="item small" onClick={() => setOpen(true)} style={{ cursor: 'pointer' }}>
      {open && <ExerciseSheet id={b.exerciseId} onClose={() => setOpen(false)} />}
      <div style={{ fontWeight: 600 }}>{ex.name} <span className="sub">ⓘ</span></div>
      <div className="sub">
        {b.kind === 'fuerza' && <>{b.targetSets} × {b.repMin}-{b.repMax} · RIR {b.rir ?? '–'} · tempo {b.tempo ?? '–'}{b.suggestedWeight ? ` · ${b.suggestedWeight} kg` : ''}</>}
        {b.kind === 'cardio' && <>{b.targetMin} min · FC ≤ {b.targetHr}</>}
        {b.kind === 'movilidad' && <>{b.targetSets} × {b.targetReps}</>}
        {b.kind === 'metcon' && <>{b.format} {b.minutes} min: {b.items.map((it) => `${it.reps} ${EX[it.exerciseId].name}`).join(' · ')}</>}
      </div>
    </div>
  )
}

const JOINTS: Joint[] = ['hombro', 'rodilla', 'espalda']

function Cooldown({ s, onAdd }: { s: Session; onAdd: (ids: string[]) => void }) {
  // se calcula con lo entrenado (sin los estiramientos ya añadidos), para que la lista no cambie al ir añadiendo
  const recs = cooldownDetail(s.blocks.filter((b) => EX[b.exerciseId].pattern !== 'estiramiento'))
  const [info, setInfo] = useState<string | null>(null)
  const added = recs.filter((r) => s.blocks.some((b) => b.exerciseId === r.id)).map((r) => r.id)
  const left = recs.filter((r) => !added.includes(r.id))
  if (!left.length) return null
  const time = (id: string) => (id === 'est-lumbar' || id === 'est-aductores' ? '45 s' : '30 s/lado')
  const short = (id: string) => { const n = EX[id].name.replace(/^Estiramiento de /, '').replace(/^Estiramiento /, ''); return n[0].toUpperCase() + n.slice(1) }
  return (
    <details className="item">
      {info && <ExerciseSheet id={info} onClose={() => setInfo(null)} />}
      <summary>
        <b className="small">🧘 Vuelta a la calma</b>
        <div className="sub small">{recs.length} estiramientos para lo que has trabajado hoy · toca para verlos</div>
      </summary>
      <div className="sub small mt">Al terminar, con el cuerpo caliente. Sin rebotes: estira hasta notar tensión, nunca dolor, y respira lento.</div>
      {recs.map((r) => (
        <div key={r.id} className="row between small" style={{ padding: '6px 0', gap: 8, borderBottom: '1px dashed #5d66a8' }}>
          <div className="grow" onClick={() => setInfo(r.id)} style={{ cursor: 'pointer' }}>
            <b>{short(r.id)}</b> <span className="sub">ⓘ</span> <span className="mono gold">{time(r.id)}</span>
            <div className="sub">{EX[r.id].cue}</div>
            <div className="sub" style={{ fontSize: 11 }}>Por: {r.from.map((x) => (x === 'metcon' ? 'el metcon' : EX[x].name)).join(', ')}</div>
          </div>
          {added.includes(r.id)
            ? <span className="pill ok">añadido</span>
            : <button className="btn sm ghost" aria-label={`Añadir ${EX[r.id].name}`} onClick={() => onAdd([r.id])}>＋</button>}
        </div>
      ))}
      {left.length > 1 && <button className="btn sm ghost mt" onClick={() => onAdd(left.map((r) => r.id))}>＋ Añadir {added.length ? 'los que quedan' : 'todos'} a la sesión</button>}
    </details>
  )
}

function MetconLog({ b, onChange }: { b: MetconBlock; onChange: (b: MetconBlock) => void }) {
  const [info, setInfo] = useState<string | null>(null)
  return (
    <div>
      {info && <ExerciseSheet id={info} onClose={() => setInfo(null)} />}
      <div className="row between">
        <b onClick={() => setInfo('metcon')} style={{ cursor: 'pointer' }}>🔥 Metcon · {b.format} {b.minutes} min <span className="sub small">ⓘ</span></b>
        <button className={`check ${b.done ? 'on' : ''}`} onClick={() => onChange({ ...b, done: !b.done })}>✔</button>
      </div>
      <div className="sub small">{b.format === 'AMRAP' ? 'Tantas rondas como puedas, a ritmo sostenible:' : 'Cada minuto, el ejercicio que toca (en orden y vuelta a empezar) y descansa lo que sobre:'}</div>
      {b.items.map((it, k) => (
        <div key={k} className="small" style={{ padding: '3px 0', cursor: 'pointer' }} onClick={() => setInfo(it.exerciseId)}>
          {b.format === 'EMOM' ? `Min ${k + 1}: ` : '• '}<b>{it.reps}</b> {EX[it.exerciseId].name} <span className="sub">ⓘ</span>
        </div>
      ))}
      {!b.done && <Countdown seconds={b.minutes * 60} label={b.format} />}
      <div className="row mt">
        <label className="f grow">{b.format === 'AMRAP' ? 'Resultado (rondas + reps)' : 'Minutos completados'}
          <input value={b.result ?? ''} placeholder={b.format === 'AMRAP' ? 'ej. 4+6' : `de ${b.minutes}`} onChange={(e) => onChange({ ...b, result: e.target.value })} />
        </label>
      </div>
    </div>
  )
}

function AddExercise({ onClose, onPick }: { onClose: () => void; onPick: (id: string) => void }) {
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<'todos' | 'fuerza' | 'cardio' | 'movilidad'>('todos')
  const list = EXERCISES.filter((e) => e.pattern !== 'calentamiento' && e.pattern !== 'metcon' && (kind === 'todos' || e.kind === kind) && e.name.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <div className="overlay" onClick={onClose} style={{ alignItems: 'flex-start', overflowY: 'auto' }}>
      <div className="win" onClick={(e) => e.stopPropagation()} style={{ marginTop: 20 }}>
        <div className="win-head"><h2>＋ Añadir ejercicio</h2><button className="btn sm ghost" onClick={onClose}>✕</button></div>
        <div className="sub small">Solo se añade a esta sesión. Tu progreso lo tiene en cuenta; las siguientes sesiones no cambian.</div>
        <input placeholder="Buscar ejercicio…" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', marginTop: 8 }} />
        <div className="chips mt">
          {([['todos', 'Todos'], ['fuerza', 'Fuerza'], ['cardio', 'Cardio'], ['movilidad', 'Movilidad']] as const).map(([k, l]) => (
            <button key={k} className={`btn sm ${kind === k ? 'on' : 'ghost'}`} onClick={() => setKind(k)}>{l}</button>
          ))}
        </div>
        <div className="col mt" style={{ maxHeight: 320, overflowY: 'auto' }}>
          {list.map((e) => (
            <button key={e.id} className="btn ghost" style={{ textAlign: 'left', fontWeight: 400 }} onClick={() => onPick(e.id)}>
              <b>{e.name}</b> <span className="sub small">· {e.muscles}</span>
            </button>
          ))}
          {list.length === 0 && <div className="sub small">Ningún ejercicio con ese nombre.</div>}
        </div>
      </div>
    </div>
  )
}

function Logger({ s }: { s: Session }) {
  const { toast, checkpoint, profile: p, sessions } = useApp()
  const [adding, setAdding] = useState(false)
  const [rest, setRest] = useState<{ end: number; total: number } | null>(null)
  const [, tick] = useState(0)
  useEffect(() => {
    if (!rest) return
    const id = window.setInterval(() => {
      tick((x) => x + 1)
      if (Date.now() >= rest.end) {
        setRest(null)
        toast('⏱️ ¡Descanso terminado! Siguiente serie')
        beep()
      }
    }, 500)
    return () => clearInterval(id)
  }, [rest])
  const left = rest ? Math.max(0, Math.ceil((rest.end - Date.now()) / 1000)) : 0
  const save = (patch: Partial<Session>) => db.sessions.update(s.id!, patch)
  const setBlock = async (i: number, b: Block) => {
    const was = isBlockDone(s.blocks[i])
    await save({ blocks: s.blocks.map((x, j) => (j === i ? b : x)) })
    if (!was && isBlockDone(b)) { toast('⚔️ ¡Enemigo derrotado!'); checkpoint() }
  }
  const done = s.status === 'hecha'
  useWakeLock(!done) // la pantalla no se apaga mientras entrenas
  useEffect(() => { if (!done && !s.startedAt) save({ startedAt: Date.now() }) }, [s.id])

  return (
    <Win title={s.title} right={done ? <span className="pill ok">COMPLETADA{s.durationMin ? ` · ${s.durationMin} min` : ''}</span> : <span className="pill">{s.phase}</span>}>
      {!done && s.startedAt && <div className="small center" style={{ marginBottom: 6 }}>Sesión en curso <b className="gold"><Elapsed since={s.startedAt} /></b> · pantalla siempre encendida</div>}
      {adding && <AddExercise onClose={() => setAdding(false)} onPick={async (id) => {
        await db.sessions.update(s.id!, { blocks: [...s.blocks, extraBlock(p, id, sessions, s.date)] })
        toast(`＋ ${EX[id].name} añadido a esta sesión`)
        setAdding(false)
      }} />}
      {s.blocks.map((b, i) => (
        <div className="item" key={i}>
          {b.kind === 'fuerza' && <StrengthLog b={b} onChange={(nb) => setBlock(i, nb)} onSet={() => { toast('¡Golpe certero!'); setRest({ end: Date.now() + b.restSec * 1000, total: b.restSec }) }} />}
          {b.kind === 'cardio' && (
            <div>
              <div className="row between"><b>{EX[b.exerciseId].name}</b><span className="sub small">{b.targetMin} min · FC ≤ {b.targetHr}</span></div>
              <div className="sub small">{EX[b.exerciseId].cue}</div>
              {!b.done && <Countdown seconds={b.targetMin * 60} label="cardio"
                onDone={() => { setBlock(i, { ...b, minutes: b.targetMin, done: true }); toast('🫀 ¡Cardio completado!') }}
                onStop={(el) => { const mins = Math.max(1, Math.round(el / 60)); setBlock(i, { ...b, minutes: mins, done: true }); toast(`🫀 ${mins} min guardados`) }} />}
              <div className="row mt">
                <label className="f grow">Minutos<input type="number" inputMode="numeric" value={b.minutes || ''} placeholder={String(b.targetMin)} onChange={(e) => setBlock(i, { ...b, minutes: +e.target.value })} /></label>
                <label className="f grow">FC media<input type="number" inputMode="numeric" value={b.avgHr || ''} onChange={(e) => setBlock(i, { ...b, avgHr: +e.target.value })} /></label>
                <button className={`check ${b.done ? 'on' : ''}`} style={{ alignSelf: 'flex-end' }} onClick={() => setBlock(i, { ...b, done: !b.done, minutes: b.minutes || b.targetMin })}>✔</button>
              </div>
            </div>
          )}
          {b.kind === 'metcon' && <MetconLog b={b} onChange={(nb) => setBlock(i, nb)} />}
          {b.kind === 'movilidad' && (
            <div>
              <div className="row between">
                <MobInfo id={b.exerciseId} sets={b.targetSets} reps={b.targetReps} />
                <button className={`check ${b.done ? 'on' : ''}`} onClick={() => setBlock(i, { ...b, done: !b.done })}>✔</button>
              </div>
              {!b.done && (() => { const d = parseDuration(b.targetReps); return d ? <Countdown small seconds={d.sec} label={d.sides > 1 ? 'por lado' : b.targetSets > 1 ? `serie (×${b.targetSets})` : undefined} /> : null })()}
            </div>
          )}
        </div>
      ))}
      {!done && <Cooldown s={s} onAdd={async (ids) => {
        await db.sessions.update(s.id!, { blocks: [...s.blocks, ...ids.map((id) => extraBlock(p, id, sessions, s.date))] })
        toast(ids.length > 1 ? '🧘 Estiramientos añadidos al final' : `🧘 ${EX[ids[0]].name} añadido`)
      }} />}
      {!done && <button className="btn ghost block mt" onClick={() => setAdding(true)}>＋ Añadir ejercicio</button>}
      {rest && (
        <div className="toast" style={{ top: 'auto', bottom: 'calc(80px + env(safe-area-inset-bottom))' }}>
          <div className="win row" style={{ gap: 12 }}>
            <span>⏱️ Descanso</span>
            <b className="gold" style={{ fontSize: 20 }}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</b>
            <button className="btn sm ghost" onClick={() => setRest({ ...rest, end: rest.end + 30000 })}>+30 s</button>
            <button className="btn sm ghost" onClick={() => setRest(null)}>✕</button>
          </div>
        </div>
      )}
      <hr />
      <div className="sub small">¿Cómo te has sentido?</div>
      <div className="row mt">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} className={`btn sm grow ${s.feeling === n ? 'on' : 'ghost'}`} onClick={() => save({ feeling: n })}>{['😫', '😕', '😐', '🙂', '💪'][n - 1]}</button>
        ))}
      </div>
      <button className={`btn block mt ${done ? 'ghost' : 'gold'}`} onClick={() => {
        save(done ? { status: 'planificada' } : { status: 'hecha', durationMin: s.startedAt ? Math.max(1, Math.round((Date.now() - s.startedAt) / 60000)) : s.durationMin })
        if (!done) toast('¡Misión cumplida! +XP')
        checkpoint()
      }}>{done ? 'Reabrir sesión' : '🏁 Terminar sesión'}</button>
      <p className="sub small center">{parse(s.date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
    </Win>
  )
}

function StrengthLog({ b, onChange, onSet }: { b: StrengthBlock; onChange: (b: StrengthBlock) => void; onSet: () => void }) {
  const ex = EX[b.exerciseId]
  const [sheet, setSheet] = useState(false)
  const iso = !!b.tempo?.startsWith('iso')
  const upd = (k: number, patch: Partial<StrengthBlock['sets'][0]>) => {
    const sets = b.sets.map((x, j) => (j === k ? { ...x, ...patch } : x))
    // si cambias el peso de una serie, propágalo a las siguientes no hechas
    if (patch.weight !== undefined) for (let j = k + 1; j < sets.length; j++) if (!sets[j].done) sets[j] = { ...sets[j], weight: patch.weight }
    onChange({ ...b, sets })
  }
  return (
    <div>
      {sheet && <ExerciseSheet id={b.exerciseId} onClose={() => setSheet(false)} />}
      <div className="row between" onClick={() => setSheet(true)} style={{ cursor: 'pointer' }}>
        <b>{ex.name} <span className="sub small">ⓘ ficha</span></b>
      </div>
      <div className="row wrap small" style={{ gap: 6, marginTop: 4 }}>
        <span className="pill gold">{b.targetSets}×{b.repMin}-{b.repMax}{iso ? ' s' : ''}</span>
        <span className="pill">RIR {b.rir ?? 10 - b.targetRpe}</span>
        <span className="pill">tempo {b.tempo ?? '–'}</span>
        <span className="pill">desc. {Math.round(b.restSec / 60 * 10) / 10} min</span>
      </div>
      <div className="sub small" style={{ marginTop: 4 }}>{ex.cue}</div>
      {b.note && <div className="small gold" style={{ marginTop: 4 }}>{b.note}</div>}
      {iso && b.sets.some((x) => !x.done) && (
        <Countdown seconds={b.repMax} label={`aguante · serie ${b.sets.findIndex((x) => !x.done) + 1}`}
          onDone={() => { const k = b.sets.findIndex((x) => !x.done); upd(k, { reps: b.repMax, done: true }); onSet() }}
          onStop={(el) => { const k = b.sets.findIndex((x) => !x.done); if (el > 0) { upd(k, { reps: el, done: true }); onSet() } }} />
      )}
      <div className="sets">
        <span className="h">#</span><span className="h">kg</span><span className="h">{iso ? 'seg' : 'reps'}</span><span className="h">RIR</span><span className="h" />
        {b.sets.map((st, k) => (
          <SetRow key={k} k={k} st={st} b={b} upd={upd} onSet={onSet} />
        ))}
      </div>
      <div className="row mt wrap">
        <button className="btn sm ghost" onClick={() => onChange({ ...b, sets: [...b.sets, { reps: 0, weight: b.sets.at(-1)?.weight ?? 0, done: false }] })}>+ serie</button>
        <span className="sub small grow" style={{ textAlign: 'right' }}>¿Molestia?</span>
        {JOINTS.map((j) => (
          <button key={j} className={`btn sm ${b.pain === j ? 'warn' : 'ghost'}`} onClick={() => {
            const pain = b.pain === j ? null : j
            // Si marcas molestia y has usado menos peso del sugerido, se registra como ajuste por dolor
            const used = Math.max(0, ...b.sets.map((x) => x.weight))
            const adjust = pain && b.suggestedWeight && used < b.suggestedWeight ? 'dolor' : b.adjust
            onChange({ ...b, pain, adjust })
          }}>{j}</button>
        ))}
      </div>
      <div className="row mt wrap">
        <span className="sub small">¿Cambiaste el peso?</span>
        {([['dolor', '⬇ por dolor'], ['costaba', '⬇ me costaba'], ['sobraba', '⬆ me sobraba']] as const).map(([k, l]) => (
          <button key={k} className={`btn sm ${b.adjust === k ? (k === 'sobraba' ? 'on' : 'warn') : 'ghost'}`} onClick={() => onChange({ ...b, adjust: b.adjust === k ? null : k })}>{l}</button>
        ))}
      </div>
    </div>
  )
}

function SetRow({ k, st, b, upd, onSet }: { k: number; st: StrengthBlock['sets'][0]; b: StrengthBlock; upd: (k: number, p: Partial<StrengthBlock['sets'][0]>) => void; onSet: () => void }) {
  return (
    <>
      <span className="mono">{k + 1}</span>
      <input type="number" inputMode="decimal" step="0.5" value={st.weight || ''} placeholder={b.suggestedWeight ? String(b.suggestedWeight) : 'kg'} onChange={(e) => upd(k, { weight: +e.target.value })} />
      <input type="number" inputMode="numeric" value={st.reps || ''} placeholder={`${b.repMin}-${b.repMax}`} onChange={(e) => upd(k, { reps: +e.target.value })} />
      <Select title="RIR: repeticiones que te quedaban en recámara" ariaLabel="RIR" value={st.rpe ?? ''} placeholder="–" onChange={(v) => upd(k, { rpe: v === 0 ? undefined : v })}
        options={[{ value: 0, label: '– (sin anotar)' }, ...[5, 4, 3, 2, 1, 0].map((r) => ({ value: 10 - r, label: r === 5 ? '5+' : String(r), desc: r === 0 ? 'Al fallo: no salía ni una más' : r >= 4 ? 'Muy cómodo' : undefined }))]} />
      <button className={`check ${st.done ? 'on' : ''}`} onClick={() => {
        const reps = st.reps || b.repMin
        upd(k, { done: !st.done, reps })
        if (!st.done) onSet()
      }}>✔</button>
    </>
  )
}

function MobInfo({ id, sets, reps }: { id: string; sets: number; reps: string }) {
  const [open, setOpen] = useState(false)
  const ex = EX[id]
  return (
    <div className="grow" onClick={() => setOpen(true)} style={{ cursor: 'pointer' }}>
      {open && <ExerciseSheet id={id} onClose={() => setOpen(false)} />}
      <b className="small">{ex.name} <span className="sub">ⓘ</span></b>
      <div className="sub small">{sets > 1 ? `${sets} × ` : ''}{reps} · {ex.cue}</div>
    </div>
  )
}

export function ExerciseSheet({ id, onClose }: { id: string; onClose: () => void }) {
  const ex = EX[id]
  const Sec = ({ t, items }: { t: string; items?: string[] }) =>
    items?.length ? (<><h3 style={{ marginTop: 12 }}>{t}</h3><ol className="small" style={{ paddingLeft: 20, margin: 0 }}>{items.map((x, i) => <li key={i} style={{ marginBottom: 5, lineHeight: 1.45 }}>{x}</li>)}</ol></>) : null
  return (
    <div className="overlay" onClick={(e) => { e.stopPropagation(); onClose() }} style={{ alignItems: 'flex-start', overflowY: 'auto' }}>
      <div className="win" onClick={(e) => e.stopPropagation()} style={{ marginTop: 20 }}>
        <div className="win-head"><h2>{ex.name}</h2><button className="btn sm ghost" onClick={onClose}>✕</button></div>
        <div className="sub small">{ex.muscles}</div>
        <div className="pill gold mt">{ex.cue}</div>
        <div className="row mt" style={{ gap: 8, flexWrap: 'wrap' }}>
          {ex.video && <a className="btn sm on" href={ex.video} target="_blank" rel="noopener noreferrer">▶ Vídeo tutorial</a>}
          <a className="btn sm ghost" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${ex.name} técnica`)}`} target="_blank" rel="noopener noreferrer">🔎 Buscar en YouTube</a>
        </div>
        {ex.tempo && ex.tempo !== '—' && <div className="small mt"><b>Tempo:</b> <span className="mono gold">{ex.tempo}</span> <span className="sub">(bajada · pausa abajo · subida · pausa arriba, en segundos)</span></div>}
        <Sec t="Colocación" items={ex.setup} />
        <Sec t="Ejecución" items={ex.steps} />
        {ex.breath && <><h3 style={{ marginTop: 12 }}>Respiración</h3><div className="small">{ex.breath}</div></>}
        {ex.errors?.length ? <><h3 style={{ marginTop: 12 }}>Errores típicos</h3>{ex.errors.map((x, i) => <div key={i} className="small danger">✖ {x}</div>)}</> : null}
        {ex.joints && <><h3 style={{ marginTop: 12 }}>🛡️ Articulaciones</h3><div className="small">{ex.joints}</div></>}
        {(ex.regress || ex.progress) && (
          <div className="grid2 mt small">
            {ex.regress && <div><b className="sub">⬇ Más fácil</b><div>{ex.regress}</div></div>}
            {ex.progress && <div><b className="sub">⬆ Más difícil</b><div>{ex.progress}</div></div>}
          </div>
        )}
      </div>
    </div>
  )
}
