import { EAT_BACK } from '../engine/sports'
import { useEffect, useState } from 'react'
import { useApp } from '../store'
import { Win, ensurePlan, SLOT_ICON } from '../ui'
import { addDays, dayShort, fmt, mondayOf, today } from '../engine/dates'
import { REC, mealIng, mealMacros, removalCheck, removeIng, restoreIng, addIng } from '../engine/recipes'
import { FOODS, household, substitutes } from '../engine/foods'
import { db } from '../db'
import { Countdown, stepMinutes } from '../timer'
import { dayMacros, shoppingList } from '../engine/mealplan'
import type { MealPlan, PlannedMeal } from '../types'
import { familyMeal, portions, sideFor, type Portion } from '../engine/household'
import { ReplaceMeal } from './ReplaceMeal'
import { ExtrasPanel } from './Extras'
import { RebuildConfirm } from './Rebuild'
import { Cookbook } from './Cookbook'
import { SIDE_HOW, mealShareText, dayShareText, ShareSheet, ShareIcon } from './Share'

export function Food() {
  const { profile: p, t, plans, toast, checkpoint, activities } = useApp()
  const menuStart = p.mealStart ?? p.createdAt ?? p.programStart
  const [ws, setWs] = useState(() => mondayOf(today() < menuStart ? menuStart : today()))
  const firstWs = mondayOf(menuStart) // no se puede ir antes de la semana en la que empezaste
  const [sel, setSel] = useState(today())
  const [view, setView] = useState<'menu' | 'compra'>('menu')
  const [book, setBook] = useState(false)
  const [shareDay, setShareDay] = useState(false)
  const hasFamily = (p.household?.length ?? 0) > 0
  const [mode, setMode] = useState<'solo' | 'familia'>(hasFamily ? p.menuMode ?? 'solo' : 'solo')
  const pors = portions(p, t)
  const plan = plans.find((x) => x.weekStart === ws)

  useEffect(() => { if (!plan) ensurePlan(p, t, plans, ws) }, [plan, ws])

  const day = plan?.days.find((d) => d.date === sel) ?? plan?.days[0]
  const tot = day ? dayMacros(day) : null
  const [replace, setReplace] = useState<PlannedMeal | null>(null)
  const toggleFav = async (id: string) => {
    const favs = p.favRecipes ?? []
    const on = !favs.includes(id)
    await db.profile.update('me', { favRecipes: on ? [...favs, id] : favs.filter((x) => x !== id) })
    toast(on ? `★ ${REC[id].name}: favorita` : 'Quitada de favoritas')
  }
  const [rebuild, setRebuild] = useState<{ kind: 'week' } | { kind: 'day'; date: string } | null>(null)
  const burned = activities.filter((l) => l.date === sel).reduce((a, l) => a + l.kcal, 0)

  if (book) return <Cookbook onClose={() => setBook(false)} />
  return (
    <>
      <Win title="📜 Objetivo diario" right={<span className="pill gold">{p.dietMode.toUpperCase()}</span>}>
        <div className="grid4 mono center">
          <div><b className="gold">{t.kcal}</b><div className="sub small">kcal</div></div>
          <div><b>{t.protein}</b><div className="sub small">prot g</div></div>
          <div><b>{t.fat}</b><div className="sub small">grasa g</div></div>
          <div><b>≤{t.carbLimit}</b><div className="sub small">HC net</div></div>
        </div>
        <div className="sub small mt">Metabolismo basal {t.bmr} · gasto total {t.tdee} kcal · {t.source === 'real' ? '📊 con tus datos reales' : t.source === 'katch' ? '📐 con tu % de grasa' : '📐 por fórmula'}. {t.note}</div>
        <details className="mt">
          <summary className="sub small">¿De dónde salen estos números?</summary>
          <ul className="small" style={{ paddingLeft: 18, margin: '6px 0 0' }}>
            {t.explain.map((x, i) => <li key={i} style={{ marginBottom: 4 }}>{x}</li>)}
            <li>Proteína: {t.leanKg ? `2,2 g por kg de masa magra (${t.leanKg} kg)` : '2 g por kg de un peso de referencia (para no inflarla si hay mucho peso de más)'}.</li>
          </ul>
        </details>
        {t.weekAdj ? <div className="small mt">⚖️ Reajuste de esta semana: <b className="gold">−{t.weekAdj} kcal/día</b> por el exceso de la semana pasada ({t.baseKcal} → {t.kcal}).</div> : null}
        {burned > 0 && <div className="small mt">🏅 Este día quemaste ~{burned} kcal en actividades libres: puedes sumar <b className="gold">+{Math.round(burned * EAT_BACK)} kcal</b>, mejor en proteína y grasa. Los carbohidratos no cambian.</div>}
      </Win>

      {hasFamily && view === 'menu' && (
        <div className="row" style={{ marginBottom: 8 }}>
          <button className={`btn sm grow ${mode === 'solo' ? 'on' : 'ghost'}`} onClick={() => setMode('solo')}>👤 Solo yo</button>
          <button className={`btn sm grow ${mode === 'familia' ? 'on' : 'ghost'}`} onClick={() => setMode('familia')}>👥 Grupo ({1 + (p.household?.length ?? 0)})</button>
        </div>
      )}
      <div className="row" style={{ marginBottom: 12 }}>
        <button className={`btn grow ${view === 'menu' ? 'gold' : 'ghost'}`} onClick={() => setView('menu')}>Menú</button>
        <button className={`btn grow ${view === 'compra' ? 'gold' : 'ghost'}`} onClick={() => setView('compra')}>🛒 Compra</button>
      </div>

      <Win title={`Semana del ${fmt(ws)}`} right={<div className="row"><button className="btn sm ghost" disabled={ws <= firstWs} onClick={() => { setWs(addDays(ws, -7)); setSel(addDays(ws, -7)) }}>◀</button><button className="btn sm ghost" onClick={() => { setWs(addDays(ws, 7)); setSel(addDays(ws, 7)) }}>▶</button></div>}>
        {view === 'menu' && (
          <div className="week">
            {[0, 1, 2, 3, 4, 5, 6].filter((i) => addDays(ws, i) >= menuStart).map((i) => {
              const d = addDays(ws, i)
              return <button key={d} className={d === sel ? 'sel' : ''} onClick={() => setSel(d)}><span className="sub">{dayShort(d)}</span><b className="small">{fmt(d)}</b></button>
            })}
          </div>
        )}
        {plan && addDays(ws, 6) >= today() && (
          <button className="btn ghost sm block mt" onClick={() => setRebuild({ kind: 'week' })}>🎲 {ws > today() ? 'Rehacer menú de la semana' : 'Rehacer lo que queda de semana'}</button>
        )}
      </Win>

      {view === 'menu' && day && (
        <>
          {tot && (
            <div className="sub small mono center" style={{ marginBottom: 8 }}>
              Total día: {tot.kcal} kcal · P{tot.protein} · G{tot.fat} · HC{tot.netCarbs}
            </div>
          )}
          {day.date >= today() && (
            <div className="row" style={{ gap: 6, marginBottom: 10 }}>
              <button className="btn sm ghost grow" onClick={() => setRebuild({ kind: 'day', date: day.date })}>🎲 Rehacer este día</button>
              <button className={`btn sm grow ${day.pinned ? 'on' : 'ghost'}`} onClick={async () => {
                await db.plans.put({ ...plan!, days: plan!.days.map((d) => (d.date === day.date ? { ...d, pinned: !d.pinned } : d)) })
                toast(day.pinned ? 'Día desfijado' : '📌 Día fijado: no se toca al rehacer la semana')
              }}>📌 {day.pinned ? 'Fijado' : 'Fijar día'}</button>
            </div>
          )}
          {day.meals.map((m) => <MealCard key={m.slot + m.recipeId} m={m} onEdit={async (mut, batch, msg) => {
            await changeMeal(plan!, day.date, m, mut, batch)
            toast(msg ?? 'Comida actualizada')
            checkpoint()
          }} onReplace={() => setReplace(m)} fav={(p.favRecipes ?? []).includes(m.recipeId)} onFav={() => toggleFav(m.recipeId)} pors={mode === 'familia' ? pors : null} you={p.name} disliked={p.dislikedFoods} onSwap={async (orig, sub, batch, msg) => {
            await swapIngredient(plan!, day.date, m, orig, sub, batch)
            toast(msg ?? (sub ? '🔁 Ingrediente cambiado' : 'Ingrediente original restaurado'))
            checkpoint()
          }} />)}
          <section className="win"><h2>🍿 Extras del día</h2><ExtrasPanel date={day.date} /></section>
          {shareDay && <ShareSheet title="Compartir menú del día" build={(l) => dayShareText(day, mode === 'familia' ? pors : null, p.name, l)} onClose={() => setShareDay(false)} />}
          <button className="btn ghost block" onClick={() => setBook(true)}>📖 Abrir recetario <span className="sub small">· ★ {(p.favRecipes ?? []).length} · 🚫 {(p.bannedRecipes ?? []).length}</span></button>
          <button className="btn ghost block mt" onClick={() => setShareDay(true)}>📤 Compartir menú del día</button>
        </>
      )}
      {rebuild && plan && <RebuildConfirm plan={plan} scope={rebuild} onClose={() => setRebuild(null)} />}
      {replace && plan && day && <ReplaceMeal plan={plan} date={day.date} meal={replace} onClose={() => setReplace(null)} />}
      {view === 'compra' && plan && <Shopping ws={ws} pors={pors} initial={hasFamily ? p.menuMode ?? 'solo' : 'solo'} />}
    </>
  )
}

async function changeMeal(plan: MealPlan, date: string, target: PlannedMeal, mut: (m: PlannedMeal) => PlannedMeal, batch: boolean) {
  const days = plan.days.map((d) => ({
    ...d,
    meals: d.meals.map((m) => {
      const hit = (d.date === date && m.slot === target.slot) || (batch && !!target.batchLabel && m.batchLabel === target.batchLabel && m.recipeId === target.recipeId)
      return hit ? mut(m) : m
    }),
  }))
  const updated = { ...plan, days }
  await db.plans.put(updated)
  // Si esa comida ya estaba registrada como comida, actualiza sus macros con las cantidades nuevas
  for (const d of days)
    for (const m of d.meals) {
      const log = await db.meals.get(`${d.date}|${m.slot}`)
      if (log && log.status === 'comido') {
        const mac = mealMacros(m)
        if (mac.kcal !== log.kcal || mac.protein !== log.protein) await db.meals.put({ ...log, kcal: mac.kcal, protein: mac.protein, netCarbs: mac.netCarbs, fat: mac.fat })
      }
    }
}

async function swapIngredient(plan: MealPlan, date: string, target: PlannedMeal, orig: string, sub: [string, number] | null, batch: boolean) {
  await changeMeal(plan, date, target, (m) => {
    const subs = { ...(m.subs ?? {}) }
    if (sub) subs[orig] = sub
    else delete subs[orig]
    return { ...m, subs }
  }, batch)
}

function MealCard({ m, pors, you, disliked, onSwap, onEdit, onReplace, fav, onFav }: { m: PlannedMeal; pors: Portion[] | null; you: string; disliked: string[]; onReplace: () => void; fav: boolean; onFav: () => void; onSwap: (orig: string, sub: [string, number] | null, batch: boolean, msg?: string) => void; onEdit: (mut: (m: PlannedMeal) => PlannedMeal, batch: boolean, msg?: string) => void }) {
  const r = REC[m.recipeId]
  const [open, setOpen] = useState(true)
  const [editing, setEditing] = useState<string | null>(null)
  const [val, setVal] = useState('')
  const [removing, setRemoving] = useState<{ key: string; f: string; grams: number } | null>(null)
  const [adding, setAdding] = useState(false)
  const mac = mealMacros(m)
  const batchDays = m.batchDays ?? (m.batchLabel?.includes('lun-mié') || m.batchLabel?.includes('jue-sáb') ? 3 : m.batchLabel ? 2 : 1)
  const cookMult = m.cookToday && m.batchLabel ? batchDays : 1
  const [todayOnly, setTodayOnly] = useState(false) // ver solo lo que comes hoy en vez de lo que cocinas para el lote
  const showMult = todayOnly ? 1 : cookMult
  const [swap, setSwap] = useState<{ orig: string; cur: string; grams: number } | null>(null)
  const subs = Object.entries(m.subs ?? {}).filter(([o, [n]]) => o !== n) // solo sustituciones, no cambios de cantidad
  const removed = Object.entries(m.subs ?? {}).filter(([o, [n, g]]) => o === n && g === 0).map(([o]) => o) // ingredientes quitados
  const fam = pors ? familyMeal(m, pors) : null
  const divisor = m.factor * showMult * (fam ? fam.plateTotal : 1) // convierte los gramos que ves en gramos por ración base
  const [sharing, setSharing] = useState(false)
  return (
    <section className="win">
      {sharing && <ShareSheet title={`Compartir ${m.slot}`} build={(l) => mealShareText(m, pors, you, l) + '\n\n_Hecho con Forja_'} onClose={() => setSharing(false)} />}
      {swap && <SwapModal orig={swap.orig} cur={swap.cur} baseGrams={REC[m.recipeId].ing.find(([f]) => f === swap.orig)![1]} factor={m.factor} disliked={disliked} batch={!!m.batchLabel}
        onClose={() => setSwap(null)} onPick={(sub, batch) => { onSwap(swap.orig, sub, batch); setSwap(null) }} />}
      {removing && <RemoveConfirm m={m} itemKey={removing.key} food={removing.f} grams={removing.grams}
        onClose={() => setRemoving(null)}
        onConfirm={(reajustar) => { onEdit((mm) => removeIng(mm, removing.key, reajustar), !!m.batchLabel, `🗑 ${FOODS[removing.f].name} quitado${reajustar ? ' · resto reajustado' : ''}`); setRemoving(null) }}
        onSubstitute={() => { setSwap({ orig: removing.key, cur: removing.f, grams: removing.grams }); setRemoving(null) }} />}
      {adding && <AddFoodModal m={m} divisor={divisor} onClose={() => setAdding(false)}
        onAdd={(f, perServing) => { onEdit((mm) => addIng(mm, f, perServing), !!m.batchLabel, `➕ ${FOODS[f].name} añadido`); setAdding(false) }} />}
      <details open={open} onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary>
          <div className="sub small">{SLOT_ICON[m.slot]} {m.slot.toUpperCase()} · {r.cuisine} · {r.minutes} min {m.batchLabel && <span className="pill gold">{m.batchLabel}</span>}</div>
          <div style={{ fontWeight: 700, marginTop: 2 }}>{r.name}</div>
          {r.whatIs && <div className="small" style={{ color: 'var(--mp)' }}>💡 {r.whatIs}</div>}
          <div className="sub small mono">{mac.kcal} kcal · P{mac.protein} · G{mac.fat} · HC{mac.netCarbs} · ración ×{m.factor}</div>
          <div className="row between" style={{ marginTop: 4 }}>
            <span className="sub small">{open ? '▴ toca para plegar' : '▾ toca para desplegar'}</span>
            <span className="row" style={{ gap: 8, alignItems: 'center' }}>
              <button className={`star ${fav ? 'on' : ''}`} aria-label={fav ? 'Quitar de favoritas' : 'Marcar como favorita'} onClick={(e) => { e.preventDefault(); onFav() }}>{fav ? '★' : '☆'}</button>
              <button className="btn sm ghost" onClick={(e) => { e.preventDefault(); onReplace() }}>🔄 Cambiar plato</button>
            </span>
          </div>
          {m.batchLabel && (m.cookToday ? <div className="small gold">🔪 Hoy cocinas el lote ({cookMult} días{fam ? ` · ${1 + pors!.length} personas` : ''})</div> : <div className="small ok">📦 Del táper: solo calentar</div>)}
        </summary>
        <hr />
        {fam && (
          <div className="small" style={{ marginBottom: 8 }}>
            <h3>👥 Reparto</h3>
            <div className="row between"><span>{you}</span><span className="mono" style={{ textAlign: 'right' }}>1 ración{m.side ? <span className="gold"> + {m.side[1]} g {FOODS[m.side[0]].name.toLowerCase().replace(' (en crudo)', '')}</span> : ' (keto)'}</span></div>
            {pors!.map((x) => {
              const side = sideFor(m, x)
              return (
                <div key={x.member.id}>
                <div className="row between" style={{ padding: '2px 0' }}>
                  <span>{x.member.name} <span className="sub">· {x.diet}</span></span>
                  <span className="mono" style={{ textAlign: 'right' }}>×{x.plate.toString().replace('.', ',')}{side && <span className="gold"> + {side.grams} g {FOODS[side.food].name.toLowerCase().replace(' (en crudo)', '')}{household(side.food, side.grams) ? ` (≈ ${household(side.food, side.grams)})` : ''}</span>}</span>
                </div>
                {fam!.swaps[x.member.id]?.map((sw) => (
                  <div key={sw.from} className="small" style={{ color: 'var(--mp)', paddingLeft: 10 }}>↳ sin {FOODS[sw.from].name.toLowerCase()}{sw.to ? `: ${sw.grams} g de ${FOODS[sw.to].name.toLowerCase()} (aparte)` : ' (se omite en su ración)'}</div>
                ))}
                </div>
              )
            })}
          </div>
        )}
        <div className="row between" style={{ alignItems: 'center', gap: 8 }}>
          <h3 style={{ margin: 0 }}>Ingredientes {fam ? `(grupo${showMult > 1 ? `, ${showMult} días` : ''})` : showMult > 1 ? `(para ${showMult} raciones)` : '(1 ración)'}</h3>
          <button className="iconbtn" aria-label="Compartir este plato" title="Compartir este plato" onClick={() => setSharing(true)}><ShareIcon /></button>
        </div>
        <div className="sub small" style={{ marginBottom: 4 }}>¿Usaste más o menos? Toca los gramos para cambiarlos (con 0 se quita). ¿Te falta algo? Toca ➕ para añadirlo o 🔁 para sustituirlo.{m.batchLabel ? ' Los cambios se aplican a todo el lote.' : ''}</div>
        {m.batchLabel && m.cookToday && cookMult > 1 && (
          <button className="btn sm ghost" style={{ marginBottom: 4 }} onClick={(e) => { e.preventDefault(); setTodayOnly(!todayOnly) }}>
            {todayOnly ? '🔪 Ver lo que cocinas para varios días' : '🍽️ Ver solo lo que comes hoy'}
          </button>
        )}
        {(fam ? fam.ing.map((x) => [x.food, x.grams / m.factor, x.was] as [string, number, string?]) : mealIng(m)).map(([f, g, was]) => {
          const grams = Math.round(g * m.factor * showMult)
          const hh = household(f, grams)
          const key = was ?? f
          const isExtra = !was && (m.extras ?? []).some(([x]) => x === f)
          const baseG = REC[m.recipeId].ing.find(([x]) => x === key)?.[1] ?? 0
          const edited = !!m.subs?.[key] && m.subs[key][0] === f && m.subs[key][1] !== baseG
          const save = () => {
            const n = Number(val.replace(',', '.'))
            setEditing(null)
            if (!val || isNaN(n) || n < 0) return
            if (n === 0) return setRemoving({ key, f, grams })
            const perServing = Math.round((n / divisor) * 10) / 10
            if (isExtra) return onEdit((mm) => ({ ...mm, extras: (mm.extras ?? []).map(([x, gg]) => (x === f ? [x, perServing] as [string, number] : [x, gg] as [string, number])) }), !!m.batchLabel, `✎ ${FOODS[f].name}: ${Math.round(n)} g`)
            onSwap(key, perServing === baseG && f === key ? null : [f, perServing], !!m.batchLabel, `✎ ${FOODS[f].name}: ${Math.round(n)} g · macros recalculadas`)
          }
          return (
            <div key={key} className="row between small" style={{ padding: '4px 0', gap: 8 }}>
              <span className="grow">{FOODS[f].name}{was && <span className="gold small"> (en vez de {FOODS[was].name.toLowerCase()})</span>}{isExtra && <span className="gold small"> (añadido)</span>}</span>
              {editing === key ? (
                <span className="row" style={{ gap: 4 }} onClick={(e) => e.preventDefault()}>
                  <input type="number" inputMode="decimal" autoFocus value={val} onChange={(e) => setVal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} style={{ width: 72, padding: '4px 6px' }} />
                  <span className="mono">g</span>
                  <button className="btn sm on" aria-label="Guardar cantidad" onClick={save}>✔</button>
                  <button className="btn sm ghost" style={{ padding: '6px 9px' }} aria-label="Quitar alimento" title="Quitar alimento" onClick={(e) => { e.preventDefault(); setEditing(null); setRemoving({ key, f, grams }) }}>✕</button>
                </span>
              ) : (
                <button className="qty" style={{ color: edited ? 'var(--mp)' : 'inherit' }}
                  aria-label={`Cambiar gramos de ${FOODS[f].name}`} onClick={(e) => { e.preventDefault(); setVal(String(grams)); setEditing(key) }}>
                  <span>{edited && '✎ '}{grams} g</span>{hh && <span className="hh">≈ {hh}</span>}
                </button>
              )}
              {edited && editing !== key && <button className="btn sm ghost" style={{ padding: '6px 9px' }} aria-label="Volver a la cantidad original" onClick={(e) => { e.preventDefault(); onSwap(key, null, !!m.batchLabel, 'Cantidad original restaurada') }}>↩</button>}
              <button className="btn sm ghost" style={{ padding: '6px 9px' }} aria-label="Sustituir" onClick={(e) => { e.preventDefault(); setSwap({ orig: was ?? f, cur: f, grams: g }) }}>🔁</button>
            </div>
          )
        })}
        {removed.map((k) => (
          <div key={k} className="row between small" style={{ padding: '4px 0', gap: 8 }}>
            <span className="grow sub" style={{ textDecoration: 'line-through' }}>{FOODS[k].name} <span style={{ textDecoration: 'none' }}>(quitado)</span></span>
            <button className="btn sm ghost" style={{ padding: '6px 9px' }} onClick={(e) => { e.preventDefault(); onEdit((mm) => restoreIng(mm, k), !!m.batchLabel, `${FOODS[k].name} vuelve al menú`) }}>↩ Volver a añadirlo</button>
          </div>
        ))}
        <div style={{ margin: '6px 0' }}>
          <button className="btn sm ghost" onClick={(e) => { e.preventDefault(); setAdding(true) }}>➕ Añadir alimento</button>
        </div>
        {m.side && (
          <div className="row between small" style={{ padding: '4px 0' }}>
            <span className="grow">➕ {FOODS[m.side[0]].name} <span className="sub">(tu guarnición de hidratos, aparte)</span></span>
            <span className="mono">{m.side[1]} g{household(m.side[0], m.side[1]) ? <span className="gold"> · ≈ {household(m.side[0], m.side[1])}</span> : ''}</span>
          </div>
        )}
        {!!m.fatTrim && r.ing.some(([f]) => ['aceite', 'mantequilla', 'nata'].includes(f)) && <div className="sub small">🫒 Grasa añadida (aceite, mantequilla, nata) reducida un {Math.round(m.fatTrim * 100)} % para tu dieta {m.side ? 'con hidratos' : ''}: las cantidades de arriba ya lo tienen en cuenta.</div>}
        {fam && Object.entries(fam.sides).map(([f, g]) => (
          <div key={f} className="row between small" style={{ padding: '4px 0' }}>
            <span className="grow">➕ {FOODS[f].name} <span className="sub">(guarnición, aparte)</span></span>
            <span className="mono" style={{ textAlign: 'right' }}>{Math.round(g * showMult)} g{household(f, g * showMult) ? <><br /><span className="gold" style={{ fontSize: 11 }}>≈ {household(f, g * showMult)}</span></> : ''}</span>
          </div>
        ))}
        <h3 style={{ marginTop: 14 }}>Cómo se hace</h3>
        {removed.length > 0 && <div className="sub small" style={{ marginBottom: 6 }}>ℹ️ Los pasos son los de la receta original: si quitaste algo, sáltate ese paso.</div>}
        {(() => { const sides = [...new Set([...(fam ? Object.keys(fam.sides) : []), ...(m.side ? [m.side[0]] : [])])]; return sides.length > 0 && <div className="small gold" style={{ marginBottom: 6 }}>➕ Guarnición: {sides.map((f) => SIDE_HOW[f]).join(' ')}</div> })()}
        {subs.length > 0 && <div className="small gold" style={{ marginBottom: 6 }}>🔁 En los pasos, usa {subs.map(([o, [n]]) => `${FOODS[n].name.toLowerCase()} donde ponga ${FOODS[o].name.toLowerCase()}`).join('; ')}.</div>}
        <ol className="small" style={{ paddingLeft: 20, margin: 0 }}>{r.steps.map((s, i) => {
          const min = stepMinutes(s)
          return <li key={i} style={{ marginBottom: 7, lineHeight: 1.45 }}>{s}{min ? <Countdown small seconds={min * 60} label={`paso ${i + 1}`} /> : null}</li>
        })}</ol>
        {r.batch && <div className="small ok mt">📦 Conservación: táper hermético en la nevera hasta 3 días. Recalienta 2-3 min en el micro, tapado.</div>}
      </details>
    </section>
  )
}

function RemoveConfirm({ m, itemKey, food, grams, onClose, onConfirm, onSubstitute }: { m: PlannedMeal; itemKey: string; food: string; grams: number; onClose: () => void; onConfirm: (reajustar: boolean) => void; onSubstitute: () => void }) {
  const check = removalCheck(m, itemKey)
  const before = mealMacros(m)
  const after = mealMacros(removeIng(m, itemKey, false))
  const reaj = mealMacros(removeIng(m, itemKey, true))
  const isBase = REC[m.recipeId].ing.some(([x]) => x === itemKey)
  const name = FOODS[food].name.toLowerCase()
  return (
    <div className="overlay" onClick={onClose} style={{ alignItems: 'flex-start', overflowY: 'auto' }}>
      <div className="win" onClick={(e) => e.stopPropagation()} style={{ marginTop: 20 }}>
        <div className="win-head"><h2>🗑 ¿Quitar {name}?</h2><button className="btn sm ghost" onClick={onClose}>✕</button></div>
        <div className="small">Ahora mismo: <b>{grams} g</b> en este plato. El plato queda en {before.kcal} kcal · P{before.protein}.</div>
        {check === 'ok' && (
          <>
            <div className="sub small mt">Reajustar sube un poco el resto de cantidades para cubrir lo que aporta {name}: quedaría en {reaj.kcal} kcal · P{reaj.protein}.</div>
            <button className="btn on block mt" onClick={() => onConfirm(true)}>Quitar y reajustar el resto</button>
          </>
        )}
        {check === 'protein' && <div className="sub small mt">Es la fuente principal de proteína de este plato. Si la quitas, reajustar daría cantidades raras: lo mejor es sustituirla por otra.</div>}
        {check === 'big' && <div className="sub small mt">Reajustar subiría demasiado las demás cantidades.</div>}
        {check !== 'ok' && isBase && <button className="btn on block mt" onClick={onSubstitute}>🔁 Sustituir por otro alimento</button>}
        <button className="btn ghost block mt" onClick={() => onConfirm(false)}>Quitar sin reajustar <span className="sub small">· quedaría en {after.kcal} kcal · P{after.protein}</span></button>
        <button className="btn ghost block mt" onClick={onClose}>Cancelar</button>
      </div>
    </div>
  )
}

function AddFoodModal({ m, divisor, onClose, onAdd }: { m: PlannedMeal; divisor: number; onClose: () => void; onAdd: (food: string, perServing: number) => void }) {
  const [q, setQ] = useState('')
  const [food, setFood] = useState<string | null>(null)
  const [val, setVal] = useState('50')
  // no se puede añadir lo que ya está en la comida ni lo que has quitado (para volverlo a poner usa ↩)
  const taken = new Set([...mealIng(m).map(([f]) => f), ...Object.entries(m.subs ?? {}).filter(([o, [n, g]]) => o === n && g === 0).map(([o]) => o)])
  const term = q.trim().toLowerCase()
  const names = Object.keys(FOODS).filter((k) => !taken.has(k) && FOODS[k].name.toLowerCase().includes(term)).slice(0, 40)
  const n = Number(val.replace(',', '.'))
  const ok = !!food && n > 0
  const perRacion = ok ? (n / divisor) * m.factor : 0 // gramos que suma a una ración
  return (
    <div className="overlay" onClick={onClose} style={{ alignItems: 'flex-start', overflowY: 'auto' }}>
      <div className="win" onClick={(e) => e.stopPropagation()} style={{ marginTop: 20 }}>
        <div className="win-head"><h2>➕ Añadir alimento</h2><button className="btn sm ghost" onClick={onClose}>✕</button></div>
        <div className="sub small">Se añade a esta comida. Después puedes ajustar las demás cantidades a mano.</div>
        <input placeholder="Buscar alimento…" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: '100%', marginTop: 8 }} />
        <div className="col mt" style={{ maxHeight: 260, overflowY: 'auto' }}>
          {names.map((k) => (
            <button key={k} className={`btn ghost ${food === k ? 'on' : ''}`} style={{ textAlign: 'left', fontWeight: 400 }}
              onClick={() => { setFood(k); setVal(FOODS[k].unit ? String(FOODS[k].unit!.g) : '50') }}>{FOODS[k].name}</button>
          ))}
          {names.length === 0 && <div className="sub small">Ningún alimento con ese nombre.</div>}
        </div>
        {food && (
          <>
            <div className="row mt" style={{ gap: 8, alignItems: 'center' }}>
              <span className="grow"><b>{FOODS[food].name}</b></span>
              <input type="number" inputMode="decimal" aria-label="Gramos" value={val} onChange={(e) => setVal(e.target.value)} style={{ width: 80 }} />
              <span className="mono">g</span>
            </div>
            {ok && <div className="small mono sub">+{Math.round((FOODS[food].kcal * perRacion) / 100)} kcal · +{Math.round((FOODS[food].p * perRacion) / 100)} g de proteína por ración</div>}
            <button className="btn on block mt" disabled={!ok} onClick={() => onAdd(food, Math.round((n / divisor) * 10) / 10)}>Añadir</button>
          </>
        )}
      </div>
    </div>
  )
}

function SwapModal({ orig, cur, baseGrams, factor, disliked, batch, onClose, onPick }: { orig: string; cur: string; baseGrams: number; factor: number; disliked: string[]; batch: boolean; onClose: () => void; onPick: (sub: [string, number] | null, batch: boolean) => void }) {
  const [all, setAll] = useState(batch)
  const opts = substitutes(orig, baseGrams, disliked)
  return (
    <div className="overlay" onClick={onClose} style={{ alignItems: 'flex-start', overflowY: 'auto' }}>
      <div className="win" onClick={(e) => e.stopPropagation()} style={{ marginTop: 20 }}>
        <div className="win-head"><h2>🔁 Sustituir</h2><button className="btn sm ghost" onClick={onClose}>✕</button></div>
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


function Shopping({ ws, pors, initial }: { ws: string; pors: Portion[]; initial: 'solo' | 'familia' }) {
  const { plans, profile: p, toast } = useApp()
  const plan = plans.find((x) => x.weekStart === ws)!
  const [withChecked, setWithChecked] = useState(false)
  const hasFamily = pors.length > 0
  const [mode, setMode] = useState<'solo' | 'familia'>(initial)
  const list = shoppingList(plan, mode === 'familia' ? pors : null)
  const key = `forja:compra:${ws}:${mode}`
  const read = () => { try { return JSON.parse(localStorage.getItem(key) || '[]') as string[] } catch { return [] } }
  const [checked, setChecked] = useState<string[]>(read)
  useEffect(() => setChecked(read()), [key])
  const toggle = (f: string) => {
    const n = checked.includes(f) ? checked.filter((x) => x !== f) : [...checked, f]
    setChecked(n)
    try { localStorage.setItem(key, JSON.stringify(n)) } catch {}
  }
  const aisles = [...new Set(list.map((x) => x.aisle))]
  // Texto para WhatsApp o compartir: por secciones, por defecto sin lo ya marcado
  const toSend = list.filter((x) => withChecked || !checked.includes(x.food))
  const pending = toSend.length
  const shareText = [
    `🛒 *Lista de la compra* · semana del ${fmt(ws)}${mode === 'familia' ? ' · grupo' : ''}`,
    ...aisles.filter((a) => toSend.some((x) => x.aisle === a)).map((a) => `\n*${a}*\n` + toSend.filter((x) => x.aisle === a).map((x) => `• ${x.name} — ${x.label}`).join('\n')),
    '\n_Hecha con Forja_',
  ].join('\n')
  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: 'Lista de la compra', text: shareText }); return }
      await navigator.clipboard.writeText(shareText)
      toast('📋 Lista copiada: pégala donde quieras')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') toast('No se pudo compartir')
    }
  }
  return (
    <>
      {hasFamily && (
        <div className="row" style={{ marginBottom: 12 }}>
          <button className={`btn sm grow ${mode === 'solo' ? 'on' : 'ghost'}`} onClick={() => setMode('solo')}>👤 Solo yo</button>
          <button className={`btn sm grow ${mode === 'familia' ? 'on' : 'ghost'}`} onClick={() => setMode('familia')}>👥 Grupo</button>
        </div>
      )}
      {aisles.map((a) => (
        <Win key={a} title={a}>
          {list.filter((x) => x.aisle === a).map((x) => (
            <div key={x.food} className="row between item small" onClick={() => toggle(x.food)} style={{ cursor: 'pointer', opacity: checked.includes(x.food) ? 0.4 : 1 }}>
              <span>{checked.includes(x.food) ? '☑' : '☐'} {x.name}</span><span className="mono">{x.label}</span>
            </div>
          ))}
        </Win>
      ))}
      <section className="win">
        <h2>📤 Enviar la lista</h2>
        <label className="row small" style={{ gap: 8, minHeight: 38 }}><input type="checkbox" style={{ width: 'auto' }} checked={withChecked} onChange={(e) => setWithChecked(e.target.checked)} /> Incluir lo ya marcado ☑</label>
        {pending === 0
          ? <div className="sub small">Lo tienes todo marcado: no queda nada por comprar.</div>
          : <div className="sub small">Se envían {pending} {pending === 1 ? 'producto' : 'productos'}{!withChecked && list.some((x) => checked.includes(x.food)) ? ' (sin lo que ya marcaste)' : ''}.</div>}
        <a className={`btn block mt ${pending ? 'gold' : 'ghost'}`} style={{ display: 'block', boxSizing: 'border-box', textAlign: 'center', textDecoration: 'none', pointerEvents: pending ? 'auto' : 'none', opacity: pending ? 1 : 0.5 }}
          href={`https://wa.me/?text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer">💬 Enviar por WhatsApp</a>
        <button className="btn ghost block mt" disabled={!pending} onClick={share}>📤 Compartir…</button>
      </section>
      <div className="sub small center">{mode === 'familia' ? `Para ${p.name} y ${pors.map((x) => x.member.name).join(', ')}, guarniciones incluidas.` : `Solo para ${p.name}.`} Añade sal, especias y hierbas a tu gusto.</div>
    </>
  )
}
