import { useState, Fragment } from 'react'
import { db } from '../db'
import { useApp } from '../store'
import type { MealPlan, PlannedMeal } from '../types'
import { REC, mealMacros } from '../engine/recipes'
import { applyReplace, replaceOptions, type ReplaceOption } from '../engine/mealplan'
import { SLOT_ICON } from '../ui'

// Cambiar un plato del menú por otro del mismo tipo, con la misma ración en calorías
export function ReplaceMeal({ plan, date, meal, onClose }: { plan: MealPlan; date: string; meal: PlannedMeal; onClose: () => void }) {
  const { profile: p, t, toast, checkpoint } = useApp()
  const [whole, setWhole] = useState(!!meal.batchLabel)
  const [ban, setBan] = useState(false)
  const day = plan.days.find((d) => d.date === date)!
  const cur = mealMacros(meal)
  const opts = replaceOptions(p, t, day, meal, whole && !!meal.batchLabel)
  const fit = opts.filter((o) => o.fits)
  const nofit = opts.filter((o) => !o.fits)

  const pick = async (o: ReplaceOption) => {
    const wholeBatch = whole && !!meal.batchLabel
    const updated = applyReplace(plan, date, meal, o.meal, wholeBatch)
    await db.plans.put(updated)
    // Si alguna comida cambiada ya estaba marcada como comida, actualiza sus macros
    for (const d of updated.days)
      for (const m of d.meals) {
        const log = await db.meals.get(`${d.date}|${m.slot}`)
        if (log?.status === 'comido') {
          const mac = mealMacros(m)
          if (mac.kcal !== log.kcal) await db.meals.put({ ...log, kcal: mac.kcal, protein: mac.protein, netCarbs: mac.netCarbs, fat: mac.fat })
        }
      }
    if (ban && !(p.bannedRecipes ?? []).includes(meal.recipeId)) await db.profile.update('me', { bannedRecipes: [...(p.bannedRecipes ?? []), meal.recipeId] })
    toast(`🔄 ${o.recipe.name}${ban ? ` · ${REC[meal.recipeId].name} no volverá a salir` : ''}`)
    checkpoint()
    onClose()
  }

  const Row = ({ o }: { o: ReplaceOption }) => (
    <button className="item" style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 0, borderBottom: '1px dashed #3a3f6a', padding: '8px 2px', cursor: 'pointer', opacity: o.fits ? 1 : 0.75 }} onClick={() => pick(o)}>
      <div style={{ fontWeight: 700 }}>{o.recipe.name}</div>
      <div className="sub small">{[o.recipe.cuisine, `${o.recipe.minutes} min`, ...(o.recipe.batch ? ['📦 lote'] : [])].map((x, i) => <Fragment key={i}>{i ? ' · ' : ''}<span className="nw">{x}</span></Fragment>)}</div>
      {o.recipe.whatIs && <div className="small sub">💡 {o.recipe.whatIs}</div>}
      <div className="small mono"><span className="nw">{o.mac.kcal} kcal · P{o.mac.protein} · HC{o.mac.netCarbs}</span><div className="sub">día: {o.dayCarbs}/{t.carbLimit} g HC · {o.dayProtein}/{t.protein} g P</div></div>
      {!o.fits && <div className="small warn-text">⚠️ {o.reasons.join(' · ')}</div>}
    </button>
  )

  return (
    <div className="overlay" onClick={onClose}>
      <div className="win" style={{ width: '100%', maxWidth: 520, maxHeight: '88vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <h2>🔄 Cambiar plato</h2>
        <div className="small">{SLOT_ICON[meal.slot]} Ahora: <b>{REC[meal.recipeId].name}</b> <div className="mono sub">{cur.kcal} kcal · P{cur.protein} · HC{cur.netCarbs}</div></div>
        <div className="sub small mt">Todas las opciones salen ajustadas a unas {cur.kcal} kcal, para que el día siga cuadrando.</div>

        {meal.batchLabel && (
          <div className="row mt" style={{ gap: 6 }}>
            <button className={`btn sm grow ${whole ? 'on' : 'ghost'}`} onClick={() => setWhole(true)}>📦 Todo el lote ({meal.batchLabel.replace(/^Lote \w+ ?/, '').replace(/[()]/g, '') || 'varios días'})</button>
            <button className={`btn sm grow ${!whole ? 'on' : 'ghost'}`} onClick={() => setWhole(false)}>Solo este día</button>
          </div>
        )}

        <label className="row small mt" style={{ gap: 8 }}>
          <input type="checkbox" style={{ width: 'auto' }} checked={ban} onChange={(e) => setBan(e.target.checked)} />
          No volver a ponerme «{REC[meal.recipeId].name}» en el menú
        </label>

        <h3 style={{ marginTop: 12 }}>✅ Encajan ({fit.length})</h3>
        {fit.length ? fit.map((o) => <Row key={o.recipe.id} o={o} />) : <div className="sub small">Ninguna opción encaja del todo este día. Mira las de abajo.</div>}

        {nofit.length > 0 && (
          <>
            <h3 style={{ marginTop: 14 }}>⚠️ No encajan ({nofit.length})</h3>
            <div className="sub small">Puedes elegirlas igualmente: solo te avisa del motivo.</div>
            {nofit.map((o) => <Row key={o.recipe.id} o={o} />)}
          </>
        )}
        <button className="btn ghost block mt" onClick={onClose}>Cancelar</button>
      </div>
    </div>
  )
}
