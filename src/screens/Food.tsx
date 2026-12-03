import { useEffect, useState } from 'react'
import { useApp } from '../store'
import { Win, ensurePlan, SLOT_ICON } from '../ui'
import { addDays, dayShort, fmt, mondayOf, today } from '../engine/dates'
import { REC, recipeMacros } from '../engine/recipes'
import { FOODS, household } from '../engine/foods'
import { dayMacros, shoppingList } from '../engine/mealplan'
import type { PlannedMeal } from '../types'

export function Food() {
  const { profile: p, t, plans, toast } = useApp()
  const [ws, setWs] = useState(mondayOf(today()))
  const [sel, setSel] = useState(today())
  const [view, setView] = useState<'menu' | 'compra'>('menu')
  const plan = plans.find((x) => x.weekStart === ws)

  useEffect(() => { if (!plan) ensurePlan(p, t, plans, ws) }, [plan, ws])

  const day = plan?.days.find((d) => d.date === sel) ?? plan?.days[0]
  const tot = day ? dayMacros(day) : null

  return (
    <>
      <Win title="📜 Objetivo diario" right={<span className="pill gold">{p.dietMode.toUpperCase()}</span>}>
        <div className="grid4 mono center">
          <div><b className="gold">{t.kcal}</b><div className="sub small">kcal</div></div>
          <div><b>{t.protein}</b><div className="sub small">prot g</div></div>
          <div><b>{t.fat}</b><div className="sub small">grasa g</div></div>
          <div><b>≤{t.carbLimit}</b><div className="sub small">HC net</div></div>
        </div>
        <div className="sub small mt">Metabolismo basal {t.bmr} · gasto total {t.tdee} kcal. {t.note}</div>
      </Win>

      <div className="row" style={{ marginBottom: 12 }}>
        <button className={`btn grow ${view === 'menu' ? 'gold' : 'ghost'}`} onClick={() => setView('menu')}>Menú</button>
        <button className={`btn grow ${view === 'compra' ? 'gold' : 'ghost'}`} onClick={() => setView('compra')}>🛒 Compra</button>
      </div>

      <Win title={`Semana del ${fmt(ws)}`} right={<div className="row"><button className="btn sm ghost" onClick={() => { setWs(addDays(ws, -7)); setSel(addDays(ws, -7)) }}>◀</button><button className="btn sm ghost" onClick={() => { setWs(addDays(ws, 7)); setSel(addDays(ws, 7)) }}>▶</button></div>}>
        {view === 'menu' && (
          <div className="week">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const d = addDays(ws, i)
              return <button key={d} className={d === sel ? 'sel' : ''} onClick={() => setSel(d)}><span className="sub">{dayShort(d)}</span><b className="small">{fmt(d)}</b></button>
            })}
          </div>
        )}
        <button className="btn ghost sm block mt" onClick={async () => { await ensurePlan(p, t, plans, ws, true); toast('Nuevo menú generado') }}>🎲 Regenerar menú de la semana</button>
      </Win>

      {view === 'menu' && day && (
        <>
          {tot && (
            <div className="sub small mono center" style={{ marginBottom: 8 }}>
              Total día: {tot.kcal} kcal · P{tot.protein} · G{tot.fat} · HC{tot.netCarbs}
            </div>
          )}
          {day.meals.map((m) => <MealCard key={m.slot} m={m} diners={p.diners} />)}
        </>
      )}
      {view === 'compra' && plan && <Shopping ws={ws} />}
    </>
  )
}

function MealCard({ m, diners }: { m: PlannedMeal; diners: number }) {
  const r = REC[m.recipeId]
  const mac = recipeMacros(r, m.factor)
  const batchDays = m.batchLabel?.includes('lun-mié') || m.batchLabel?.includes('jue-sáb') ? 3 : m.batchLabel ? 2 : 1
  const cookMult = m.cookToday && m.batchLabel ? batchDays : 1
  return (
    <section className="win">
      <details open>
        <summary>
          <div className="sub small">{SLOT_ICON[m.slot]} {m.slot.toUpperCase()} · {r.cuisine} · {r.minutes} min {m.batchLabel && <span className="pill gold">{m.batchLabel}</span>}</div>
          <div style={{ fontWeight: 700, marginTop: 2 }}>{r.name}</div>
          <div className="sub small mono">{mac.kcal} kcal · P{mac.protein} · G{mac.fat} · HC{mac.netCarbs} · ración ×{m.factor}</div>
          <div className="sub small" style={{ marginTop: 4 }}>▾ toca para plegar/desplegar</div>
          {m.batchLabel && (m.cookToday ? <div className="small gold">🔪 Hoy cocinas el lote ({cookMult} raciones{diners > 1 ? ` × ${diners} personas` : ''})</div> : <div className="small ok">📦 Del táper: solo calentar</div>)}
        </summary>
        <hr />
        <h3>Ingredientes {cookMult * diners > 1 ? `(para ${cookMult * diners} raciones)` : '(1 ración)'}</h3>
        {r.ing.map(([f, g]) => {
          const grams = Math.round(g * m.factor * cookMult * diners)
          const hh = household(f, grams)
          return (
            <div key={f} className="row between small" style={{ padding: '3px 0' }}>
              <span>{FOODS[f].name}</span>
              <span className="mono" style={{ textAlign: 'right' }}>{grams} g{hh && <span className="gold"> · ≈ {hh}</span>}</span>
            </div>
          )
        })}
        <h3 style={{ marginTop: 14 }}>Cómo se hace</h3>
        <ol className="small" style={{ paddingLeft: 20, margin: 0 }}>{r.steps.map((s, i) => <li key={i} style={{ marginBottom: 7, lineHeight: 1.45 }}>{s}</li>)}</ol>
        {r.batch && <div className="small ok mt">📦 Conservación: táper hermético en la nevera hasta 3 días. Recalienta 2-3 min en el micro, tapado.</div>}
      </details>
    </section>
  )
}

function Shopping({ ws }: { ws: string }) {
  const { plans, profile: p } = useApp()
  const plan = plans.find((x) => x.weekStart === ws)!
  const list = shoppingList(plan, p.diners)
  const key = `forja:compra:${ws}`
  const [checked, setChecked] = useState<string[]>(() => { try { return JSON.parse(localStorage.getItem(key) || '[]') } catch { return [] } })
  const toggle = (f: string) => {
    const n = checked.includes(f) ? checked.filter((x) => x !== f) : [...checked, f]
    setChecked(n)
    try { localStorage.setItem(key, JSON.stringify(n)) } catch {}
  }
  const aisles = [...new Set(list.map((x) => x.aisle))]
  return (
    <>
      {aisles.map((a) => (
        <Win key={a} title={a}>
          {list.filter((x) => x.aisle === a).map((x) => (
            <div key={x.food} className="row between item small" onClick={() => toggle(x.food)} style={{ cursor: 'pointer', opacity: checked.includes(x.food) ? 0.4 : 1 }}>
              <span>{checked.includes(x.food) ? '☑' : '☐'} {x.name}</span><span className="mono">{x.label}</span>
            </div>
          ))}
        </Win>
      ))}
      <div className="sub small center">Cantidades para {p.diners} {p.diners > 1 ? 'personas' : 'persona'} · añade sal, especias y hierbas a tu gusto.</div>
    </>
  )
}
