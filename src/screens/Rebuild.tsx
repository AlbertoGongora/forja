import { useMemo } from 'react'
import { db } from '../db'
import { useApp } from '../store'
import type { MealPlan } from '../types'
import { rebuildPlan } from '../engine/mealplan'
import { dayLong, fmt, today } from '../engine/dates'

// Confirmación antes de rehacer: qué se mantiene y qué cambia
export function RebuildConfirm({ plan, scope, onClose }: { plan: MealPlan; scope: { kind: 'week' } | { kind: 'day'; date: string }; onClose: () => void }) {
  const { profile: p, t, meals, toast, checkpoint } = useApp()
  const seed = useMemo(() => Date.now(), [])
  const res = useMemo(() => rebuildPlan(p, t, plan, meals, today(), scope, seed), [plan, scope, meals, t, p, seed])
  const s = res.summary
  const go = async () => {
    await db.plans.put(res.plan)
    toast(scope.kind === 'week' ? '🎲 Semana rehecha (lo registrado se mantiene)' : '🎲 Día rehecho')
    checkpoint()
    onClose()
  }
  const dl = (d: string) => `${dayLong(d)} ${fmt(d)}`
  return (
    <div className="overlay" onClick={onClose}>
      <div className="win" style={{ width: '100%', maxWidth: 480 }} onClick={(e) => e.stopPropagation()}>
        <h2>🎲 {scope.kind === 'week' ? 'Rehacer lo que queda de semana' : `Rehacer el ${dl(scope.date)}`}</h2>
        {!s.days.length ? <div className="sub">No queda ningún día por rehacer en esta semana.</div> : (
          <ul className="small" style={{ paddingLeft: 18 }}>
            {s.kept > 0 && <li>Se {s.kept === 1 ? 'mantiene' : 'mantienen'} <b>{s.kept}</b> {s.kept === 1 ? 'comida que ya registraste' : 'comidas que ya registraste'}.</li>}
            {s.keptLots.map((l) => <li key={l}>Se mantiene el <b>{l}</b>: ya está cocinado, tienes los táperes.</li>)}
            {s.newLots.map((l) => <li key={l}>El <b>{l}</b> aún no está cocinado: cambia de receta.</li>)}
            {s.pinnedSkipped.length > 0 && <li>📌 Días fijados que no se tocan: {s.pinnedSkipped.map(dl).join(', ')}.</li>}
            <li>Se {s.rebuilt === 1 ? 'rehace' : 'rehacen'} <b>{s.rebuilt}</b> {s.rebuilt === 1 ? 'comida' : 'comidas'}{scope.kind === 'week' ? ` (${s.days.map(dl).join(', ')})` : ''}.</li>
            {s.adj < 0 && <li>Esta semana vas <b>+{s.excess} kcal</b> sobre el objetivo: lo que queda se reparte con <b>{s.adj} kcal/día</b>, sin bajar del metabolismo basal y sin tocar la proteína.</li>}
            {s.adj > 0 && <li>Esta semana vas {s.excess} kcal por debajo: lo que queda sube un poco (+{s.adj} kcal/día).</li>}
            {scope.kind === 'week' && <li className="sub">La lista de la compra de esos días cambia. Si ya compraste, quizá te encaje mejor rehacer solo un día o cambiar platos sueltos.</li>}
          </ul>
        )}
        <div className="row mt" style={{ gap: 8 }}>
          <button className="btn ghost grow" onClick={onClose}>Cancelar</button>
          <button className="btn gold grow" disabled={!s.days.length} onClick={go}>Rehacer</button>
        </div>
      </div>
    </div>
  )
}
