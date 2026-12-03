import { useEffect, useState } from 'react'
import { useApp } from '../store'
import { Win, ensurePlan, SLOT_ICON } from '../ui'
import { addDays, dayShort, fmt, mondayOf, today } from '../engine/dates'
import { REC, mealIng, mealMacros } from '../engine/recipes'
import { FOODS, household, substitutes } from '../engine/foods'
import { db } from '../db'
import { dayMacros, shoppingList } from '../engine/mealplan'
import type { MealPlan, PlannedMeal } from '../types'

export function Food() {
  const { profile: p, t, plans, toast, checkpoint } = useApp()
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
          {day.meals.map((m) => <MealCard key={m.slot} m={m} diners={p.diners} disliked={p.dislikedFoods} onSwap={async (orig, sub, batch) => {
            await swapIngredient(plan!, day.date, m, orig, sub, batch)
            toast(sub ? '🔁 Ingrediente cambiado' : 'Ingrediente original restaurado')
            checkpoint()
          }} />)}
        </>
      )}
      {view === 'compra' && plan && <Shopping ws={ws} />}
    </>
  )
}

async function swapIngredient(plan: MealPlan, date: string, target: PlannedMeal, orig: string, sub: [string, number] | null, batch: boolean) {
  const days = plan.days.map((d) => ({
    ...d,
    meals: d.meals.map((m) => {
      const hit = (d.date === date && m.slot === target.slot) || (batch && !!target.batchLabel && m.batchLabel === target.batchLabel && m.recipeId === target.recipeId)
      if (!hit) return m
      const subs = { ...(m.subs ?? {}) }
      if (sub) subs[orig] = sub
      else delete subs[orig]
      return { ...m, subs }
    }),
  }))
  await db.plans.put({ ...plan, days })
}

function MealCard({ m, diners, disliked, onSwap }: { m: PlannedMeal; diners: number; disliked: string[]; onSwap: (orig: string, sub: [string, number] | null, batch: boolean) => void }) {
  const r = REC[m.recipeId]
  const mac = mealMacros(m)
  const batchDays = m.batchLabel?.includes('lun-mié') || m.batchLabel?.includes('jue-sáb') ? 3 : m.batchLabel ? 2 : 1
  const cookMult = m.cookToday && m.batchLabel ? batchDays : 1
  const [swap, setSwap] = useState<{ orig: string; cur: string; grams: number } | null>(null)
  const subs = Object.entries(m.subs ?? {})
  return (
    <section className="win">
      {swap && <SwapModal orig={swap.orig} cur={swap.cur} baseGrams={REC[m.recipeId].ing.find(([f]) => f === swap.orig)![1]} factor={m.factor} disliked={disliked} batch={!!m.batchLabel}
        onClose={() => setSwap(null)} onPick={(sub, batch) => { onSwap(swap.orig, sub, batch); setSwap(null) }} />}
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
        <div className="sub small" style={{ marginBottom: 4 }}>¿Te falta algo? Toca 🔁 para cambiarlo por un equivalente.</div>
        {mealIng(m).map(([f, g, was]) => {
          const grams = Math.round(g * m.factor * cookMult * diners)
          const hh = household(f, grams)
          return (
            <div key={was ?? f} className="row between small" style={{ padding: '4px 0', gap: 6 }}>
              <span className="grow">{FOODS[f].name}{was && <span className="gold small"> (en vez de {FOODS[was].name.toLowerCase()})</span>}</span>
              <span className="mono" style={{ textAlign: 'right' }}>{grams} g{hh && <span className="gold"> · ≈ {hh}</span>}</span>
              <button className="btn sm ghost" style={{ padding: '3px 7px' }} aria-label="Sustituir" onClick={(e) => { e.preventDefault(); setSwap({ orig: was ?? f, cur: f, grams: g }) }}>🔁</button>
            </div>
          )
        })}
        <h3 style={{ marginTop: 14 }}>Cómo se hace</h3>
        {subs.length > 0 && <div className="small gold" style={{ marginBottom: 6 }}>🔁 En los pasos, usa {subs.map(([o, [n]]) => `${FOODS[n].name.toLowerCase()} donde ponga ${FOODS[o].name.toLowerCase()}`).join('; ')}.</div>}
        <ol className="small" style={{ paddingLeft: 20, margin: 0 }}>{r.steps.map((s, i) => <li key={i} style={{ marginBottom: 7, lineHeight: 1.45 }}>{s}</li>)}</ol>
        {r.batch && <div className="small ok mt">📦 Conservación: táper hermético en la nevera hasta 3 días. Recalienta 2-3 min en el micro, tapado.</div>}
      </details>
    </section>
  )
}

function SwapModal({ orig, cur, baseGrams, factor, disliked, batch, onClose, onPick }: { orig: string; cur: string; baseGrams: number; factor: number; disliked: string[]; batch: boolean; onClose: () => void; onPick: (sub: [string, number] | null, batch: boolean) => void }) {
  const [all, setAll] = useState(batch)
  const opts = substitutes(orig, baseGrams, disliked)
  return (
    <div className="overlay" onClick={onClose} style={{ alignItems: 'flex-start', overflowY: 'auto' }}>
      <div className="win" onClick={(e) => e.stopPropagation()} style={{ marginTop: 20 }}>
        <div className="row between"><h2>🔁 Sustituir</h2><button className="btn sm ghost" onClick={onClose}>✕</button></div>
        <div className="small">Original: <b>{FOODS[orig].name}</b> · {Math.round(baseGrams * factor)} g por ración</div>
        <div className="sub small">Las cantidades se ajustan para mantener la ración: las proteínas igualan la proteína, las verduras el peso, y las grasas y quesos las calorías.</div>
        {batch && <label className="row small mt"><input type="checkbox" style={{ width: 'auto' }} checked={all} onChange={(e) => setAll(e.target.checked)} /> Aplicar a todos los días de este lote</label>}
        {cur !== orig && <button className="btn sm block mt" onClick={() => onPick(null, all)}>↩ Volver a {FOODS[orig].name.toLowerCase()}</button>}
        <div className="col mt">
          {opts.map((o) => (
            <button key={o.food} className={`btn ghost ${o.food === cur ? 'on' : ''}`} style={{ textAlign: 'left', fontWeight: 400 }} onClick={() => onPick(o.food === orig ? null : [o.food, o.grams], all)}>
              <div className="row between"><b>{FOODS[o.food].name}</b><span className="mono">{Math.round(o.grams * factor)} g{household(o.food, o.grams * factor) ? ` ≈ ${household(o.food, o.grams * factor)}` : ''}</span></div>
              <div className="small mono sub">{o.dKcal >= 0 ? '+' : ''}{Math.round(o.dKcal * factor)} kcal · {o.dProt >= 0 ? '+' : ''}{Math.round(o.dProt * factor)} P · {o.dCarb >= 0 ? '+' : ''}{Math.round(o.dCarb * factor * 10) / 10} HC {o.warn && <span className="danger">⚠ {o.warn}</span>}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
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
