import { useState } from 'react'
import { useApp } from '../store'
import { Win, ensureSession, KIND_ICON } from '../ui'
import { addDays, dayShort, fmt, mondayOf, today, parse } from '../engine/dates'
import { dayType, phaseFor, planSession, weekNumber } from '../engine/program'
import { EX } from '../engine/exercises'
import { db } from '../db'
import type { Block, Joint, Session, StrengthBlock } from '../types'

export function Training({ initialDate }: { initialDate?: string }) {
  const { profile: p, sessions } = useApp()
  const [sel, setSel] = useState(initialDate ?? today())
  const ws = mondayOf(sel)
  const week = weekNumber(p, sel)
  const ph = phaseFor(week)
  const saved = sessions.find((s) => s.date === sel)
  const planned = saved ?? planSession(p, sel, sessions)

  return (
    <>
      <Win title={`Semana ${week}`} right={<div className="row"><button className="btn sm ghost" onClick={() => setSel(addDays(sel, -7))}>◀</button><button className="btn sm ghost" onClick={() => setSel(today())}>Hoy</button><button className="btn sm ghost" onClick={() => setSel(addDays(sel, 7))}>▶</button></div>}>
        <div className="sub small">Fase <span className="gold">{ph.name}</span> · {ph.desc}</div>
        <div className="week mt">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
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
      {!planned && <Win><div className="sub">Descanso. Si te apetece: paseo de 30 min (no cuenta como sesión, pero sí para la cabeza).</div></Win>}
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
    </>
  )
}

function Preview({ b }: { b: Block }) {
  const ex = EX[b.exerciseId]
  return (
    <div className="item small">
      <div style={{ fontWeight: 600 }}>{ex.name}</div>
      <div className="sub">
        {b.kind === 'fuerza' && <>{b.targetSets} × {b.repMin}-{b.repMax} · RPE {b.targetRpe}{b.suggestedWeight ? ` · ${b.suggestedWeight} kg` : ''}</>}
        {b.kind === 'cardio' && <>{b.targetMin} min · FC ≤ {b.targetHr}</>}
        {b.kind === 'movilidad' && <>{b.targetSets} × {b.targetReps}</>}
      </div>
    </div>
  )
}

const JOINTS: Joint[] = ['hombro', 'rodilla', 'espalda']

function Logger({ s }: { s: Session }) {
  const { toast } = useApp()
  const save = (patch: Partial<Session>) => db.sessions.update(s.id!, patch)
  const setBlock = (i: number, b: Block) => save({ blocks: s.blocks.map((x, j) => (j === i ? b : x)) })
  const done = s.status === 'hecha'

  return (
    <Win title={s.title} right={done ? <span className="pill ok">COMPLETADA</span> : <span className="pill">{s.phase}</span>}>
      {s.blocks.map((b, i) => (
        <div className="item" key={i}>
          {b.kind === 'fuerza' && <StrengthLog b={b} onChange={(nb) => setBlock(i, nb)} onSet={() => toast('¡Golpe certero!')} />}
          {b.kind === 'cardio' && (
            <div>
              <div className="row between"><b>{EX[b.exerciseId].name}</b><span className="sub small">{b.targetMin} min · FC ≤ {b.targetHr}</span></div>
              <div className="sub small">{EX[b.exerciseId].cue}</div>
              <div className="row mt">
                <label className="f grow">Minutos<input type="number" inputMode="numeric" value={b.minutes || ''} placeholder={String(b.targetMin)} onChange={(e) => setBlock(i, { ...b, minutes: +e.target.value })} /></label>
                <label className="f grow">FC media<input type="number" inputMode="numeric" value={b.avgHr || ''} onChange={(e) => setBlock(i, { ...b, avgHr: +e.target.value })} /></label>
                <button className={`check ${b.done ? 'on' : ''}`} style={{ alignSelf: 'flex-end' }} onClick={() => setBlock(i, { ...b, done: !b.done, minutes: b.minutes || b.targetMin })}>✔</button>
              </div>
            </div>
          )}
          {b.kind === 'movilidad' && (
            <div className="row between">
              <div><b className="small">{EX[b.exerciseId].name}</b><div className="sub small">{b.targetSets} × {b.targetReps} · {EX[b.exerciseId].cue}</div></div>
              <button className={`check ${b.done ? 'on' : ''}`} onClick={() => setBlock(i, { ...b, done: !b.done })}>✔</button>
            </div>
          )}
        </div>
      ))}
      <hr />
      <div className="sub small">¿Cómo te has sentido?</div>
      <div className="row mt">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} className={`btn sm grow ${s.feeling === n ? 'on' : 'ghost'}`} onClick={() => save({ feeling: n })}>{['😫', '😕', '😐', '🙂', '💪'][n - 1]}</button>
        ))}
      </div>
      <button className={`btn block mt ${done ? 'ghost' : 'gold'}`} onClick={() => {
        save({ status: done ? 'planificada' : 'hecha' })
        if (!done) toast('¡Misión cumplida! +XP')
      }}>{done ? 'Reabrir sesión' : '🏁 Terminar sesión'}</button>
      <p className="sub small center">{parse(s.date).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
    </Win>
  )
}

function StrengthLog({ b, onChange, onSet }: { b: StrengthBlock; onChange: (b: StrengthBlock) => void; onSet: () => void }) {
  const ex = EX[b.exerciseId]
  const upd = (k: number, patch: Partial<StrengthBlock['sets'][0]>) => {
    const sets = b.sets.map((x, j) => (j === k ? { ...x, ...patch } : x))
    // si cambias el peso de una serie, propágalo a las siguientes no hechas
    if (patch.weight !== undefined) for (let j = k + 1; j < sets.length; j++) if (!sets[j].done) sets[j] = { ...sets[j], weight: patch.weight }
    onChange({ ...b, sets })
  }
  return (
    <div>
      <details>
        <summary className="row between">
          <b>{ex.name}</b>
          <span className="sub small">{b.targetSets}×{b.repMin}-{b.repMax} · RPE {b.targetRpe} ⓘ</span>
        </summary>
        <div className="sub small" style={{ marginTop: 4 }}>{ex.muscles} · {ex.cue}</div>
      </details>
      {b.note && <div className="small gold" style={{ marginTop: 4 }}>{b.note}</div>}
      <div className="sets">
        <span className="h">#</span><span className="h">kg</span><span className="h">reps</span><span className="h">RPE</span><span className="h" />
        {b.sets.map((st, k) => (
          <SetRow key={k} k={k} st={st} b={b} upd={upd} onSet={onSet} />
        ))}
      </div>
      <div className="row mt wrap">
        <button className="btn sm ghost" onClick={() => onChange({ ...b, sets: [...b.sets, { reps: 0, weight: b.sets.at(-1)?.weight ?? 0, done: false }] })}>+ serie</button>
        <span className="sub small grow" style={{ textAlign: 'right' }}>¿Molestia?</span>
        {JOINTS.map((j) => (
          <button key={j} className={`btn sm ${b.pain === j ? 'warn' : 'ghost'}`} onClick={() => onChange({ ...b, pain: b.pain === j ? null : j })}>{j}</button>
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
      <select value={st.rpe ?? ''} onChange={(e) => upd(k, { rpe: e.target.value ? +e.target.value : undefined })}>
        <option value="">–</option>
        {[5, 6, 7, 8, 9, 10].map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
      <button className={`check ${st.done ? 'on' : ''}`} onClick={() => {
        const reps = st.reps || b.repMin
        upd(k, { done: !st.done, reps })
        if (!st.done) onSet()
      }}>✔</button>
    </>
  )
}
