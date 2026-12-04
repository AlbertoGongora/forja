import { useMemo, useState } from 'react'
import { db } from '../db'
import { useApp } from '../store'
import type { MealSlot } from '../types'
import { RECIPES, recipeMacros, styleOf, levelOf, STYLES, LEVELS, type Recipe } from '../engine/recipes'
import { recipeTaste } from '../engine/mealplan'
import { FOODS, household } from '../engine/foods'
import { SLOT_ICON } from '../ui'

type ListFilter = 'todas' | 'fav' | 'descartadas'
const SLOTS: [MealSlot | 'todos', string][] = [['todos', 'Todo'], ['desayuno', '🌅 Desayuno'], ['comida', '🍲 Comida'], ['cena', '🌙 Cena'], ['snack', '🥜 Snack']]
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

// 📖 Recetario: todas las recetas, favoritas y descartadas
export function Cookbook() {
  const { profile: p, plans, meals, toast } = useApp()
  const [q, setQ] = useState('')
  const [list, setList] = useState<ListFilter>('todas')
  const [slot, setSlot] = useState<MealSlot | 'todos'>('todos')
  const favs = p.favRecipes ?? []
  const banned = p.bannedRecipes ?? []

  // Veces que la has cocinado: comidas del menú marcadas como comidas
  const cooked = useMemo(() => {
    const n: Record<string, number> = {}
    const eaten = new Set(meals.filter((m) => m.status === 'comido' && m.slot !== 'extra').map((m) => m.id))
    for (const pl of plans) for (const d of pl.days) for (const m of d.meals) if (eaten.has(`${d.date}|${m.slot}`)) n[m.recipeId] = (n[m.recipeId] ?? 0) + 1
    return n
  }, [plans, meals])

  const shown = RECIPES.filter((r) => {
    if (list === 'fav' && !favs.includes(r.id)) return false
    if (list === 'descartadas' && !banned.includes(r.id)) return false
    if (list === 'todas' && banned.includes(r.id)) return false
    if (slot !== 'todos' && !r.slots.includes(slot)) return false
    if (q && !norm(`${r.name} ${r.cuisine} ${r.ing.map(([f]) => FOODS[f].name).join(' ')}`).includes(norm(q))) return false
    return true
  }).sort((a, b) => Number(favs.includes(b.id)) - Number(favs.includes(a.id)) || a.name.localeCompare(b.name))

  const save = (patch: { favRecipes?: string[]; bannedRecipes?: string[] }) => db.profile.update('me', patch)
  const toggleFav = (r: Recipe) => {
    const on = !favs.includes(r.id)
    save({ favRecipes: on ? [...favs, r.id] : favs.filter((x) => x !== r.id) })
    toast(on ? `⭐ ${r.name}: favorita` : 'Quitada de favoritas')
  }
  const toggleBan = (r: Recipe) => {
    const on = !banned.includes(r.id)
    save({ bannedRecipes: on ? [...banned, r.id] : banned.filter((x) => x !== r.id), ...(on ? { favRecipes: favs.filter((x) => x !== r.id) } : {}) })
    toast(on ? `🚫 ${r.name} no volverá a salir en el menú` : `↩ ${r.name} vuelve a poder salir en el menú`)
  }
  const learned = Object.keys(cooked).length

  return (
    <>
      <section className="win">
        <div className="row between"><h2>📖 Recetario</h2><span className="small sub">{RECIPES.length} recetas · 🔥 {learned} cocinadas</span></div>
        <input placeholder="Buscar: pollo, lentejas, salmón, italiana…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="row mt" style={{ gap: 6 }}>
          <button className={`btn sm grow ${list === 'todas' ? 'on' : 'ghost'}`} onClick={() => setList('todas')}>Todas</button>
          <button className={`btn sm grow ${list === 'fav' ? 'on' : 'ghost'}`} onClick={() => setList('fav')}>⭐ Favoritas ({favs.length})</button>
          <button className={`btn sm grow ${list === 'descartadas' ? 'on' : 'ghost'}`} onClick={() => setList('descartadas')}>🚫 Descartadas ({banned.length})</button>
        </div>
        <div className="chips mt">
          {SLOTS.map(([v, l]) => <button key={v} className={`btn sm ${slot === v ? 'on' : 'ghost'}`} onClick={() => setSlot(v)}>{l}</button>)}
        </div>
        {list === 'fav' && <div className="sub small mt">Las favoritas salen más a menudo al generar o rehacer el menú.</div>}
        {list === 'descartadas' && <div className="sub small mt">Estas no salen en el menú. Toca «↩ Recuperar» para que vuelvan.</div>}
      </section>
      {!shown.length && <section className="win"><div className="sub">{list === 'fav' ? 'Aún no tienes favoritas. Toca ☆ en cualquier receta.' : list === 'descartadas' ? 'No has descartado ninguna receta.' : 'No hay recetas con esa búsqueda.'}</div></section>}
      {shown.map((r) => <RecipeCard key={r.id} r={r} fav={favs.includes(r.id)} banned={banned.includes(r.id)} times={cooked[r.id] ?? 0} onFav={() => toggleFav(r)} onBan={() => toggleBan(r)} note={recipeNote(p, r)} />)}
    </>
  )
}

function recipeNote(p: Parameters<typeof recipeTaste>[0], r: Recipe): string | null {
  if (r.carbs && p.dietMode === 'keto') return 'Lleva hidratos: no sale en tu menú keto'
  return recipeTaste(p, r)
}

function RecipeCard({ r, fav, banned, times, onFav, onBan, note }: { r: Recipe; fav: boolean; banned: boolean; times: number; onFav: () => void; onBan: () => void; note: string | null }) {
  const [open, setOpen] = useState(false)
  const mac = recipeMacros(r)
  const st = STYLES.find((s) => s.id === styleOf(r))!
  return (
    <section className="win" style={{ opacity: banned ? 0.75 : 1 }}>
      <div className="row between" style={{ alignItems: 'flex-start', gap: 8 }}>
        <div className="grow" onClick={() => setOpen(!open)} style={{ cursor: 'pointer' }}>
          <div className="sub small">{r.slots.map((s) => SLOT_ICON[s]).join('')} {r.cuisine} · {r.minutes} min · {st.icon} · {LEVELS.find((l) => l.v === levelOf(r))!.name}{r.batch ? ' · 📦 lote' : ''}</div>
          <div style={{ fontWeight: 700 }}>{r.name}</div>
          <div className="sub small mono">{mac.kcal} kcal · P{mac.protein} · G{mac.fat} · HC{mac.netCarbs} <span style={{ fontFamily: 'inherit' }}>(ración base)</span></div>
          {r.whatIs && <div className="small" style={{ color: 'var(--mp)' }}>💡 {r.whatIs}</div>}
          <div className="small">
            {times > 0 && <span className="gold">🔥 Cocinada {times} {times === 1 ? 'vez' : 'veces'} </span>}
            {note && !banned && <span className="sub">· {note}</span>}
          </div>
        </div>
        {!banned && <button className={`btn sm ${fav ? 'on' : 'ghost'}`} aria-label={fav ? 'Quitar de favoritas' : 'Marcar como favorita'} onClick={onFav}>{fav ? '⭐' : '☆'}</button>}
      </div>
      {banned && <button className="btn sm block mt" onClick={onBan}>↩ Recuperar (que vuelva a salir en el menú)</button>}
      <div className="sub small mt" onClick={() => setOpen(!open)} style={{ cursor: 'pointer' }}>{open ? '▴ toca para plegar' : '▾ toca para ver ingredientes y pasos'}</div>
      {open && (
        <>
          <hr />
          <h3>Ingredientes (ración base)</h3>
          {r.ing.map(([f, g]) => (
            <div key={f} className="row between small" style={{ padding: '2px 0' }}>
              <span>{FOODS[f].name}</span><span className="mono">{g} g{household(f, g) ? <span className="gold"> · ≈ {household(f, g)}</span> : ''}</span>
            </div>
          ))}
          <div className="sub small">En tu menú la ración se ajusta a tus calorías.</div>
          <h3 style={{ marginTop: 12 }}>Cómo se hace</h3>
          <ol className="small" style={{ paddingLeft: 20, margin: 0 }}>{r.steps.map((s, i) => <li key={i} style={{ marginBottom: 6, lineHeight: 1.45 }}>{s}</li>)}</ol>
          {!banned && <button className="btn sm ghost block mt" onClick={onBan}>🚫 No me gusta: que no salga en el menú</button>}
        </>
      )}
    </section>
  )
}
