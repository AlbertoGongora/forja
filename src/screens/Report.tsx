import { useState } from 'react'
import { useApp } from '../store'
import { Win } from '../ui'
import { addDays, fmt, mondayOf, today } from '../engine/dates'
import { lastWeekStart, weekReport, type WeekReport } from '../engine/report'
import { RARITY_ICON } from '../engine/encounters'
import { Sprite } from '../sprites'

const RANK_COLOR: Record<string, string> = { S: '#ffd75e', A: '#4fe08a', B: '#59b7ff', C: '#ffb03b', D: '#ff6b6b' }

export function useReport(weekStart: string) {
  const { profile, sessions, meals, body, plans, t, game, activities } = useApp()
  return weekReport(profile, weekStart, sessions, meals, body, plans, t, game.level, today(), activities)
}

export function ReportView({ r }: { r: WeekReport }) {
  return (
    <div>
      <div className="row" style={{ gap: 14 }}>
        <div className="mono center" style={{ fontSize: 46, fontWeight: 900, lineHeight: 1, color: RANK_COLOR[r.rank], textShadow: '2px 2px 0 #000' }}>{r.rank}</div>
        <div className="grow">
          <div style={{ fontWeight: 700 }}>Semana del {fmt(r.weekStart)} al {fmt(addDays(r.weekStart, 6))}</div>
          <div className="sub small">Puntuación {r.score}/100 · entreno 45 · dieta 30 · registro 15 · pesajes 10</div>
        </div>
        <div style={{ opacity: r.boss.defeated ? 1 : 0.4 }}><Sprite name={r.boss.name} size={44} dead={!r.boss.defeated} /></div>
      </div>

      <div className="grid4 mono center small mt">
        <div><b className="gold">{r.training.done}/{r.training.planned}</b><div className="sub">sesiones</div></div>
        <div><b className="gold">{r.diet.ok}/{r.diet.days}</b><div className="sub">dieta OK</div></div>
        <div><b className="gold">{r.weight.delta !== undefined ? `${r.weight.delta > 0 ? '+' : ''}${r.weight.delta}` : '–'}</b><div className="sub">kg tend.</div></div>
        <div><b className="gold">{r.boss.pct}%{r.boss.rarity ? ` ${RARITY_ICON[r.boss.rarity as 'oro']}` : ''}</b><div className="sub">jefe</div></div>
      </div>

      <div className="grid3 mono center small mt">
        <div><b>{r.diet.avgProtein} g</b><div className="sub">prot. media</div></div>
        <div><b>{r.diet.avgCarbs} g</b><div className="sub">HC medios</div></div>
        <div><b>{r.training.feeling ?? '–'}/5</b><div className="sub">sensación</div></div>
      </div>

      {r.wins.length > 0 && <><h3 style={{ marginTop: 14 }} className="ok">✔ Lo que ha ido bien</h3>{r.wins.map((x, i) => <div key={i} className="small" style={{ marginBottom: 3 }}>• {x}</div>)}</>}
      {r.fails.length > 0 && <><h3 style={{ marginTop: 14, color: 'var(--danger)' }}>✖ Dónde has fallado</h3>{r.fails.map((x, i) => <div key={i} className="small" style={{ marginBottom: 3 }}>• {x}</div>)}</>}
      {r.tips.length > 0 && <><h3 style={{ marginTop: 14 }}>➜ Qué mejorar la próxima semana</h3>{r.tips.map((x, i) => <div key={i} className="small" style={{ marginBottom: 5, lineHeight: 1.45 }}>{i + 1}. {x}</div>)}</>}
      {(r.adjusts.dolor + r.adjusts.costaba + r.adjusts.sobraba) > 0 && (
        <div className="sub small mt">Ajustes de peso: ⬇ dolor {r.adjusts.dolor} · ⬇ costaba {r.adjusts.costaba} · ⬆ sobraba {r.adjusts.sobraba}</div>
      )}
    </div>
  )
}

// Tarjeta en Hoy: el informe de la semana pasada, hasta que lo cierres
export function LastWeekCard() {
  const lw = lastWeekStart(today())
  const r = useReport(lw)
  const key = `forja:informe:${lw}`
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem(key) === '1' } catch { return false } })
  const [open, setOpen] = useState(false)
  if (!r.hasData || hidden) return null
  return (
    <>
      <Win title="📜 Informe semanal" right={<button className="btn sm ghost" onClick={() => { setHidden(true); try { localStorage.setItem(key, '1') } catch {} }}>✕</button>}>
        <div className="row between">
          <div className="small">Semana del {fmt(lw)}: <b style={{ color: RANK_COLOR[r.rank] }}>Rango {r.rank}</b> · {r.fails.length} punto{r.fails.length === 1 ? '' : 's'} a mejorar</div>
          <button className="btn sm gold" onClick={() => setOpen(true)}>Ver</button>
        </div>
      </Win>
      {open && (
        <div className="overlay" onClick={() => setOpen(false)} style={{ alignItems: 'flex-start', overflowY: 'auto' }}>
          <div className="win" onClick={(e) => e.stopPropagation()} style={{ marginTop: 20 }}>
            <div className="win-head"><h2>📜 Informe semanal</h2><button className="btn sm ghost" onClick={() => setOpen(false)}>✕</button></div>
            <ReportView r={r} />
          </div>
        </div>
      )}
    </>
  )
}

// Historial en Progreso
export function ReportHistory() {
  const { profile: p } = useApp()
  const [ws, setWs] = useState(mondayOf(today()))
  const r = useReport(ws)
  const isCurrent = ws === mondayOf(today())
  const firstWs = mondayOf(p.createdAt ?? p.programStart) // no se puede ir antes de la semana en la que empezaste
  return (
    <Win title="📜 Informes semanales" right={<div className="row"><button className="btn sm ghost" disabled={ws <= firstWs} onClick={() => setWs(addDays(ws, -7))}>◀</button><button className="btn sm ghost" disabled={isCurrent} onClick={() => setWs(addDays(ws, 7))}>▶</button></div>}>
      {isCurrent && <div className="sub small" style={{ marginBottom: 6 }}>Semana en curso (provisional hasta el domingo).</div>}
      {r.hasData ? <ReportView r={r} /> : <div className="sub">Sin datos esa semana.</div>}
    </Win>
  )
}
