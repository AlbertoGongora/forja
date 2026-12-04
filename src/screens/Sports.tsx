import { useState } from 'react'
import { db } from '../db'
import { useApp } from '../store'
import type { ActivityLog, Profile } from '../types'
import { SPORTS, INTENSITY, activityKcal, activityXp, mySports, sportById, EAT_BACK } from '../engine/sports'
import { weightTrend } from '../engine/nutrition'

const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// Selector de deportes (onboarding y ajustes). Incluye "Otro" para escribir uno propio.
export function SportsPicker({ p, onChange }: { p: Pick<Profile, 'sports' | 'customSports' | 'sex'>; onChange: (v: { sports: string[]; customSports: NonNullable<Profile['customSports']> }) => void }) {
  const sel = p.sports ?? []
  const customs = p.customSports ?? []
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('🏅')
  const toggle = (id: string) => onChange({ sports: sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id], customSports: customs })
  const add = () => {
    const n = name.trim()
    if (!n) return
    const id = `c-${slug(n) || Date.now()}`
    onChange({ sports: [...new Set([...sel, id])], customSports: [...customs.filter((c) => c.id !== id), { id, name: n, icon: icon || '🏅' }] })
    setName('')
  }
  const job = (j: [string, string]) => (p.sex === 'm' ? j[1] : j[0])
  return (
    <div>
      <div className="chips">
        {SPORTS.map((s) => (
          <button key={s.id} className={`btn sm ${sel.includes(s.id) ? 'on' : 'ghost'}`} onClick={() => toggle(s.id)} title={`Clase: ${job(s.job)}`}>{s.icon} {s.name}</button>
        ))}
        {customs.map((c) => (
          <button key={c.id} className={`btn sm ${sel.includes(c.id) ? 'on' : 'ghost'}`} onClick={() => toggle(c.id)}>{c.icon} {c.name}</button>
        ))}
      </div>
      <div className="row mt" style={{ gap: 6 }}>
        <input style={{ width: 52, textAlign: 'center' }} value={icon} onChange={(e) => setIcon(e.target.value)} aria-label="Icono" />
        <input className="grow" placeholder="Otro deporte (ej. surf)" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <button className="btn sm" onClick={add} disabled={!name.trim()}>Añadir</button>
      </div>
      {sel.length > 0 && (
        <div className="sub small mt">Clases que podrás desbloquear: {sel.map((id) => { const s = sportById(p as Profile, id); return `${s.icon} ${job(s.job)}` }).join(' · ')}</div>
      )}
    </div>
  )
}

// Registro de actividades libres de un día (Hoy y Entreno)
export function ActivityPanel({ date, compact }: { date: string; compact?: boolean }) {
  const { profile: p, activities, body, toast, checkpoint } = useApp()
  const [open, setOpen] = useState(false)
  const list = activities.filter((l) => l.date === date)
  const kcal = list.reduce((a, l) => a + l.kcal, 0)
  const del = async (l: ActivityLog) => { if (l.id) { await db.activities.delete(l.id); checkpoint() } }
  if (compact && !list.length && !(p.sports ?? []).length) return null
  return (
    <section className="win">
      <div className="row between"><h2>🏅 Actividad libre</h2>{kcal > 0 && <span className="small gold">~{kcal} kcal</span>}</div>
      {list.map((l) => {
        const s = sportById(p, l.sportId)
        return (
          <div key={l.id} className="row between small" style={{ padding: '4px 0', borderBottom: '1px dashed #3a3f6a' }}>
            <span>{s.icon} <b>{s.name}</b> · {l.minutes} min · {INTENSITY[l.intensity - 1].label.toLowerCase()} · +{activityXp(l.minutes, l.intensity)} XP{l.note ? <span className="sub"> · {l.note}</span> : null}</span>
            <button className="btn sm ghost" onClick={() => del(l)} aria-label="Borrar">✕</button>
          </div>
        )
      })}
      {kcal > 0 && <div className="sub small mt">Hoy puedes comer unas <b>{Math.round(kcal * EAT_BACK)} kcal</b> más (la mitad de lo quemado). Mejor en proteína y grasa: los carbohidratos no cambian.</div>}
      {!list.length && <div className="sub small">¿Pádel, natación, una ruta…? Regístralo aquí: da XP, sube atributos y ajusta tus calorías del día.</div>}
      <button className="btn ghost block mt" onClick={() => setOpen(true)}>＋ Registrar actividad</button>
      {open && <ActivityForm date={date} weight={weightTrend(body).at(-1)?.trend ?? p.startWeightKg} onClose={() => setOpen(false)} onSaved={(xp) => { toast(`🏅 Actividad registrada · +${xp} XP`); checkpoint() }} />}
    </section>
  )
}

function ActivityForm({ date, weight, onClose, onSaved }: { date: string; weight: number; onClose: () => void; onSaved: (xp: number) => void }) {
  const { profile: p, activities } = useApp()
  const mine = mySports(p, activities)
  const others = SPORTS.filter((s) => !mine.some((m) => m.id === s.id))
  const [sportId, setSportId] = useState(mine[0]?.id ?? '')
  const [minutes, setMinutes] = useState(60)
  const [intensity, setIntensity] = useState<1 | 2 | 3>(2)
  const [note, setNote] = useState('')
  const sport = sportId ? sportById(p, sportId) : null
  const kcal = sport ? activityKcal(sport, minutes, intensity, weight) : 0
  const xp = activityXp(minutes, intensity)
  const save = async () => {
    if (!sport || minutes <= 0) return
    // Si el deporte no estaba en su lista, se añade para que aparezca su clase
    if (!(p.sports ?? []).includes(sport.id)) await db.profile.update('me', { sports: [...(p.sports ?? []), sport.id] })
    await db.activities.add({ date, sportId: sport.id, minutes, intensity, kcal, note: note.trim() || undefined })
    onSaved(xp)
    onClose()
  }
  return (
    <div className="overlay" onClick={onClose}>
      <div className="win" style={{ width: '100%', maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <h2>🏅 Registrar actividad</h2>
        <div className="sub small">Deporte</div>
        <select className="mt" value={sportId} onChange={(e) => setSportId(e.target.value)} style={{ width: '100%' }}>
          <option value="" disabled>Elige…</option>
          {mine.length > 0 && <optgroup label="Tus deportes">{mine.map((s) => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}</optgroup>}
          <optgroup label="Otros">{others.map((s) => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}</optgroup>
        </select>
        <div className="sub small mt">Minutos</div>
        <div className="row mt" style={{ gap: 6 }}>
          {[30, 45, 60, 90].map((m) => <button key={m} className={`btn sm grow ${minutes === m ? 'on' : 'ghost'}`} onClick={() => setMinutes(m)}>{m}</button>)}
          <input type="number" inputMode="numeric" min={5} max={600} value={minutes} onChange={(e) => setMinutes(Math.max(0, Number(e.target.value)))} style={{ width: 70 }} />
        </div>
        <div className="sub small mt">Intensidad</div>
        <div className="row mt" style={{ gap: 6 }}>
          {INTENSITY.map((i) => (
            <button key={i.v} className={`btn sm grow ${intensity === i.v ? 'on' : 'ghost'}`} onClick={() => setIntensity(i.v)}>{i.label}<div className="small" style={{ fontWeight: 400 }}>{i.hint}</div></button>
          ))}
        </div>
        <input className="mt" style={{ width: '100%' }} placeholder="Nota (opcional): partido, ruta, piscina…" value={note} onChange={(e) => setNote(e.target.value)} />
        {sport && <div className="small mt">≈ <b className="gold">{kcal} kcal</b> extra · <b className="gold">+{xp} XP</b> · clase {p.sex === 'm' ? sport.job[1] : sport.job[0]}</div>}
        <div className="row mt" style={{ gap: 8 }}>
          <button className="btn ghost grow" onClick={onClose}>Cancelar</button>
          <button className="btn gold grow" disabled={!sport || minutes <= 0} onClick={save}>Guardar</button>
        </div>
      </div>
    </div>
  )
}
