import type { DayMenu, MealLog, MealPlan, MealSlot, PlannedMeal, Profile } from '../types'
import { addDays } from './dates'
import { FOODS } from './foods'
import { REC, RECIPES, ADDED_FATS, mealIng, mealMacros, recipeMacros, sideMacros, sumMacros, styleOf, levelOf, STYLES, type Recipe } from './recipes'
import type { Targets } from './nutrition'
import { memberIng, sideFor, SIDE, type Portion } from './household'

// PRNG con semilla: la misma semana + semilla da el mismo menú; "regenerar" cambia la semilla.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296
    return seed / 4294967296
  }
}
function shuffle<T>(arr: T[], r: () => number) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const SHARE: Record<MealSlot, number> = { desayuno: 0.25, comida: 0.36, cena: 0.29, snack: 0.1 }
const round = (x: number) => Math.round(x * 10) / 10
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))

function factorFor(r: Recipe, slot: MealSlot, kcal: number) {
  return round(clamp((kcal * SHARE[slot]) / recipeMacros(r).kcal, 0.6, 1.8))
}

// ¿Puede salir este plato en el menú? (sin alimentos que no quiere y sin platos descartados)
export function recipeAllowed(p: Profile, rec: Recipe) {
  if ((p.bannedRecipes ?? []).includes(rec.id)) return false
  // Platos con hidratos: nunca en keto; en low-carb solo si la ración no pasa de 35 g
  if (rec.carbs && (p.dietMode === 'keto' || (p.dietMode === 'lowcarb' && recipeMacros(rec).netCarbs > 35))) return false
  return !rec.ing.some(([f]) => p.dislikedFoods.some((d) => FOODS[f].name.toLowerCase().includes(d.toLowerCase())))
}
export const DEFAULT_STYLES: ('clasica' | 'internacional' | 'exotica')[] = ['clasica', 'internacional']
/** ¿Encaja con sus gustos de cocina? El estilo solo filtra comidas y cenas; el nivel, todo menos los snacks. */
export function recipeTaste(p: Profile, rec: Recipe): string | null {
  const styles = p.cookStyles?.length ? p.cookStyles : DEFAULT_STYLES
  const main = rec.slots.includes('comida') || rec.slots.includes('cena')
  if (main && !rec.slots.includes('desayuno') && !styles.includes(styleOf(rec))) return `otro estilo (${STYLES.find((x) => x.id === styleOf(rec))!.name.toLowerCase()})`
  // Los platos de lote se cocinan una vez para varios días: se permite un nivel más
  if (!rec.slots.includes('snack') && levelOf(rec) > (p.cookLevel ?? 2) + (rec.batch ? 1 : 0)) return levelOf(rec) === 3 ? 'receta elaborada' : 'receta de nivel medio'
  return null
}

// ===== Low-carb y normal: mismo plato + guarnición de hidratos y menos grasa añadida =====
// Criterio: proteína alta para conservar músculo en déficit (ISSN 2017: 1,6-2,4 g/kg), hidratos hasta tu
// objetivo (low-carb 50-130 g/día; normal ≥40 % de la energía) y grasa en la franja de la EFSA (20-35 %).
const SIDE_SHARE_ME: Partial<Record<MealSlot, number>> = { desayuno: 0.25, comida: 0.4, cena: 0.35 }
const SIDE_DEFAULT: Record<string, string> = { desayuno: 'pan', comida: 'arroz', cena: 'pan' }
const round5 = (x: number) => Math.max(10, Math.round(x / 5) * 5)
export const sideFoodFor = (recipeId: string, slot: MealSlot) => SIDE[recipeId] ?? SIDE_DEFAULT[slot] ?? 'pan'

export function adaptDay(p: Profile, t: Targets, meals: PlannedMeal[]): PlannedMeal[] {
  if (p.dietMode === 'keto') return meals
  const base = sumMacros(meals.map(mealMacros))
  const gap = t.carbLimit * 0.95 - base.netCarbs
  if (gap <= 5) return meals
  // 1) Guarnición de hidratos repartida entre desayuno, comida y cena
  // Los platos que ya llevan hidratos (legumbre, arroz, pasta) no llevan guarnición: el resto se reparte entre los demás
  const eligible = (m: PlannedMeal) => !!SIDE_SHARE_ME[m.slot] && !REC[m.recipeId].carbs
  const totalShare = meals.filter(eligible).reduce((a, m) => a + SIDE_SHARE_ME[m.slot]!, 0)
  let out = meals.map((m) => {
    if (!eligible(m) || !totalShare) return m
    const food = sideFoodFor(m.recipeId, m.slot)
    const share = Math.min(0.6, SIDE_SHARE_ME[m.slot]! / totalShare)
    return { ...m, side: [food, round5((gap * share) / (FOODS[food].c / 100))] as [string, number] }
  })
  const sideK = sumMacros(out.map((m) => sideMacros(m) ?? { kcal: 0, protein: 0, fat: 0, netCarbs: 0 })).kcal
  let over = base.kcal + sideK - t.kcal
  // 2) Primero se quita grasa añadida (aceite, mantequilla, nata), hasta un 70 %
  if (over > 0) {
    const fatK = out.reduce((a, m) => a + REC[m.recipeId].ing.filter(([f]) => ADDED_FATS.includes(f) && !m.subs?.[f]).reduce((b, [f, g]) => b + (FOODS[f].kcal * g * m.factor) / 100, 0), 0)
    const trim = fatK > 0 ? Math.round(clamp(over / fatK, 0, 0.7) * 100) / 100 : 0
    out = out.map((m) => ({ ...m, fatTrim: trim || undefined }))
    over -= fatK * trim
  }
  // 3) Si aún sobra, se reducen un poco las raciones, pero sin bajar de la proteína objetivo
  //    (la proteína manda en déficit); lo que falte por cuadrar se quita de la guarnición.
  if (over > 0) {
    const plate = sumMacros(out.map((m) => mealMacros({ ...m, side: undefined })))
    const sideP = sumMacros(out.map((m) => sideMacros(m) ?? { kcal: 0, protein: 0, fat: 0, netCarbs: 0 })).protein
    const sProt = plate.protein > 0 ? (t.protein * 0.97 - sideP) / plate.protein : 0.6
    const s = clamp(Math.max((plate.kcal - over) / plate.kcal, sProt), 0.6, 1)
    out = out.map((m) => ({ ...m, factor: round(m.factor * s) }))
    over -= plate.kcal * (1 - s)
    if (over > 15) {
      const k = clamp(1 - over / sideK, 0.3, 1)
      out = out.map((m) => (m.side ? { ...m, side: [m.side[0], round5(m.side[1] * k)] as [string, number] } : m))
    }
  }
  return out
}

// ===== Cambiar un plato del menú =====
export interface ReplaceOption {
  recipe: Recipe
  meal: PlannedMeal // el plato nuevo ya escalado a las mismas kcal
  mac: ReturnType<typeof mealMacros>
  dayCarbs: number
  dayProtein: number
  fits: boolean
  reasons: string[]
}

/** Alternativas para una comida: mismo tipo (desayuno, comida…), misma ración en calorías y cómo queda el día */
export function replaceOptions(p: Profile, t: Targets, day: DayMenu, target: PlannedMeal, wholeBatch: boolean): ReplaceOption[] {
  const cur = mealMacros(target)
  const rest = day.meals.filter((m) => m.slot !== target.slot)
  const restMac = sumMacros(rest.map(mealMacros))
  const out: ReplaceOption[] = []
  for (const rec of RECIPES) {
    if (rec.id === target.recipeId || !rec.slots.includes(target.slot) || !recipeAllowed(p, rec)) continue
    // Misma guarnición (en hidratos) y mismo recorte de grasa si no haces keto
    const oldSide = sideMacros(target)
    let side: [string, number] | undefined
    if (target.side && oldSide) { const food = sideFoodFor(rec.id, target.slot); side = [food, round5((oldSide.netCarbs / FOODS[food].c) * 100)] }
    const sideK = side ? (FOODS[side[0]].kcal * side[1]) / 100 : 0
    const unit = mealMacros({ slot: target.slot, recipeId: rec.id, factor: 1, fatTrim: target.fatTrim }).kcal
    const factor = round(clamp((cur.kcal - sideK) / unit, 0.5, 2))
    const meal: PlannedMeal = { slot: target.slot, recipeId: rec.id, factor, side, fatTrim: target.fatTrim, batchLabel: wholeBatch ? target.batchLabel : undefined, cookToday: wholeBatch ? target.cookToday : undefined, batchDays: wholeBatch ? target.batchDays : undefined }
    const mac = mealMacros(meal)
    const dayCarbs = round(restMac.netCarbs + mac.netCarbs)
    const dayProtein = Math.round(restMac.protein + mac.protein)
    const reasons: string[] = []
    if (dayCarbs > t.carbLimit) reasons.push(`te pasas ${round(dayCarbs - t.carbLimit)} g de HC`)
    if (mac.protein < cur.protein * 0.8 && dayProtein < t.protein * 0.9) reasons.push(`se queda corto de proteína (${Math.round(mac.protein - cur.protein)} g)`)
    if (wholeBatch && !rec.batch) reasons.push('no aguanta varios días en táper')
    const taste = recipeTaste(p, rec)
    if (taste) reasons.push(taste)
    out.push({ recipe: rec, meal, mac, dayCarbs, dayProtein, fits: reasons.length === 0, reasons })
  }
  // Primero los que encajan; dentro de cada grupo, los que más se parecen en proteína
  return out.sort((a, b) => Number(b.fits) - Number(a.fits) || Math.abs(a.mac.protein - cur.protein) - Math.abs(b.mac.protein - cur.protein))
}

/** Aplica el cambio de plato: solo ese día o todo el lote */
export function applyReplace(plan: MealPlan, date: string, target: PlannedMeal, next: PlannedMeal, wholeBatch: boolean): MealPlan {
  const inLot = (m: PlannedMeal) => !!target.batchLabel && m.slot === target.slot && m.batchLabel === target.batchLabel && m.recipeId === target.recipeId
  let passCook = false // si quitas el día en que se cocinaba el lote, cocina el siguiente día del lote
  const days = plan.days.map((d) => ({
    ...d,
    meals: d.meals.map((m) => {
      if (wholeBatch && inLot(m)) return { ...next, batchLabel: m.batchLabel, cookToday: m.cookToday, batchDays: m.batchDays, subs: undefined, extras: undefined }
      if (d.date === date && m.slot === target.slot) {
        if (m.cookToday && m.batchLabel) passCook = true
        return { ...next, batchLabel: undefined, cookToday: undefined, subs: undefined, extras: undefined }
      }
      if (passCook && inLot(m)) { passCook = false; return { ...m, cookToday: true } }
      return m
    }),
  }))
  return { ...plan, days }
}

// ===== Generador de menús =====
type Mac = { kcal: number; protein: number; netCarbs: number; fat: number }
const ZERO: Mac = { kcal: 0, protein: 0, netCarbs: 0, fat: 0 }

// ===== Modo del menú y favoritas =====
export type MenuMode = 'fav' | 'mix' | 'new'
export interface MenuOpts { mode?: MenuMode; cooked?: Set<string> }
export const MENU_MODES: { id: MenuMode; icon: string; name: string; desc: string }[] = [
  { id: 'fav', icon: '★', name: 'Mis favoritas', desc: 'Tus favoritas primero: cada una una vez por semana, repartidas por días.' },
  { id: 'mix', icon: '🎲', name: 'Mezcla', desc: 'Variado, con alguna favorita de vez en cuando.' },
  { id: 'new', icon: '✨', name: 'Probar platos nuevos', desc: 'Sin favoritas y primero lo que nunca has cocinado.' },
]
/** Veces que has cocinado cada receta: comidas del menú marcadas como comidas */
export function cookedCounts(plans: MealPlan[], logs: MealLog[]): Record<string, number> {
  const n: Record<string, number> = {}
  const eaten = new Set(logs.filter((m) => m.status === 'comido' && m.slot !== 'extra').map((m) => m.id))
  for (const pl of plans) for (const d of pl.days) for (const m of d.meals) if (eaten.has(`${d.date}|${m.slot}`)) n[m.recipeId] = (n[m.recipeId] ?? 0) + 1
  return n
}

function buildPools(p: Profile, r: () => number, o: MenuOpts = {}) {
  const ok = (rec: Recipe) => recipeAllowed(p, rec)
  const mode = o.mode ?? 'mix'
  const fav = new Set(p.favRecipes ?? [])
  const cooked = o.cooked ?? new Set<string>()
  // Orden: favoritas delante (fav/mezcla) o, en «nuevos», sin favoritas y primero lo nunca cocinado
  const order = (list: Recipe[], lots: boolean) => {
    if (mode === 'new') return list.sort((a, b) => Number(cooked.has(a.id)) - Number(cooked.has(b.id)))
    if (lots && mode === 'mix') return list // en mezcla los lotes no se fuerzan a favoritas
    return list.sort((a, b) => Number(fav.has(b.id)) - Number(fav.has(a.id)))
  }
  // Primero las recetas de su gusto; si no llegan al mínimo para variar, se completa con las más cercanas
  const pool = (slot: MealSlot, batch?: boolean, min = 3) => {
    let base = RECIPES.filter((x) => x.slots.includes(slot) && ok(x) && (batch === undefined || x.batch === batch))
    if (mode === 'new') { const nf = base.filter((x) => !fav.has(x.id)); if (nf.length >= min) base = nf }
    // Una favorita entra aunque su estilo o nivel no esté marcado: la has elegido tú
    const likes = (x: Recipe) => fav.has(x.id) || !recipeTaste(p, x)
    const liked = order(shuffle(base.filter(likes), r), !!batch)
    if (liked.length >= min) return liked
    const rest = shuffle(base.filter((x) => !likes(x)), r).sort((a, b) => levelOf(a) - levelOf(b))
    return [...liked, ...rest].slice(0, Math.max(min, liked.length))
  }
  const U: Record<string, Mac> = Object.fromEntries(RECIPES.map((x) => [x.id, recipeMacros(x)]))
  const density = (x: Recipe) => (U[x.id].netCarbs / U[x.id].kcal) * 700 // HC por cada 700 kcal
  // En keto, los lotes (que no se pueden ajustar día a día) se eligen entre los más bajos en hidratos
  let batchLunch = pool('comida', true)
  if (p.dietMode === 'keto') { const low = batchLunch.filter((x) => density(x) <= 12); if (low.length >= 3) batchLunch = low }
  return { breakfasts: pool('desayuno'), quick: pool('cena', false, 5), snacks: pool('snack'), batchLunch, U, mode, fav, cooked }
}
type Pools = ReturnType<typeof buildPools>

const macrosOf = (U: Record<string, Mac>, ms: PlannedMeal[]): Mac => {
  let kcal = 0, protein = 0, netCarbs = 0, fat = 0
  for (const m of ms) { const u = U[m.recipeId]; kcal += u.kcal * m.factor; protein += u.protein * m.factor; netCarbs += u.netCarbs * m.factor; fat += u.fat * m.factor }
  return { kcal, protein, netCarbs, fat }
}

const MAIN: MealSlot[] = ['desayuno', 'comida', 'cena']
/** Favoritas «principales» (desayuno, comida o cena) que el menú puede poner */
function mainFavs(pools: Pools): string[] {
  return [...new Set([...pools.breakfasts, ...pools.quick, ...pools.batchLunch].filter((x) => pools.fav.has(x.id)).map((x) => x.id))]
}
/** Máximo de favoritas principales por día: 1 hasta 7 favoritas, 2 a partir de 8 */
const favCap = (pools: Pools) => (mainFavs(pools).length > 7 ? 2 : 1)
/**
 * Reparto de favoritas: cada una una vez por semana, repartidas por días antes de repetir día.
 * Devuelve cuántas favoritas principales nuevas puede llevar cada día.
 */
function favSchedule(pools: Pools, days: { date: string; fixed: PlannedMeal[] }[], usedFavs: Set<string>): Record<string, number> {
  const out: Record<string, number> = Object.fromEntries(days.map((d) => [d.date, 0]))
  if (pools.mode === 'new') return out
  const cap = favCap(pools)
  const placeable = new Set([...pools.breakfasts, ...pools.quick].filter((x) => pools.fav.has(x.id)).map((x) => x.id))
  const pending = [...placeable].filter((id) => !usedFavs.has(id)).length
  const room = days.map((d) => ({ date: d.date, cap: cap - d.fixed.filter((m) => MAIN.includes(m.slot) && pools.fav.has(m.recipeId)).length })).filter((d) => d.cap > 0)
  let placed = 0
  room.forEach((d, k) => {
    const n = Math.max(0, Math.min(d.cap, Math.floor((pending * (k + 1)) / room.length + 1e-9) - placed))
    out[d.date] = n
    placed += n
  })
  return out
}
interface FavDay { used: Set<string>; allowed: number }

/**
 * Elige los platos que faltan en un día.
 * fixed: platos que se quedan tal cual (lotes, comidas ya registradas); fixedMac: lo que ya suma el día
 * (para lo registrado, los valores reales del registro). fill: huecos a rellenar.
 */
function optimizeDay(p: Profile, t: Targets, pools: Pools, r: () => number, fixed: PlannedMeal[], fixedMac: Mac, fill: MealSlot[], dayKcal: number, prevBf: string, used: Set<string>, fd: FavDay, adaptAll = false): PlannedMeal[] {
  const { U, mode, fav, cooked } = pools
  // Favoritas ya puestas esta semana (y en «nuevos», todas) fuera, si queda con qué rellenar
  const keep = (list: Recipe[]) => { const a = list.filter((x) => !fd.used.has(x.id) && !(mode === 'new' && fav.has(x.id))); return a.length ? a : list }
  const breakfasts = keep(pools.breakfasts), quick = keep(pools.quick), snacks = keep(pools.snacks)
  const isFav = (x: Recipe | null) => !!x && fav.has(x.id)
  const fresh = (list: Recipe[], n: number, avoid: string[]) => {
    const a = list.filter((x) => !used.has(x.id) && !avoid.includes(x.id))
    return (a.length >= 3 ? a : list.filter((x) => !avoid.includes(x.id))).slice(0, n)
  }
  const fixedIds = fixed.map((m) => m.recipeId)
  const bfOpts: (Recipe | null)[] = fill.includes('desayuno') ? breakfasts : [null]
  const luOpts: (Recipe | null)[] = fill.includes('comida') ? fresh(quick.filter((x) => x.slots.includes('comida')), 6, fixedIds) : [null]
  const diOpts: (Recipe | null)[] = fill.includes('cena') ? fresh(quick, 8, fixedIds) : [null]
  const snOpts: (Recipe | null)[] = fill.includes('snack') ? [null, ...snacks] : [null]
  // Lo que queda por cubrir del día, quitando lo fijo
  const left = { kcal: dayKcal - fixedMac.kcal, protein: t.protein - fixedMac.protein, carbs: t.carbLimit - fixedMac.netCarbs, fat: t.fat - fixedMac.fat }
  // Favoritas: no más de las que tocan hoy; en «favoritas» se empuja a ponerlas, en mezcla solo un empujoncito
  const favScore = (n: number, snFav: boolean, fresh: number) => {
    if (mode === 'new') return -fresh * 3
    const over = Math.max(0, n - fd.allowed) * 60
    const hit = Math.min(n, fd.allowed)
    return over - (mode === 'fav' ? hit * 12 + (snFav ? 12 : 0) : hit * 3 + (snFav ? 2.5 : 0))
  }
  let best: { meals: PlannedMeal[]; score: number } | null = null
  for (const bf of bfOpts)
    for (const lu of luOpts)
      for (const di of diOpts) {
        if (lu && di && lu.id === di.id) continue
        if (bf && (bf.id === lu?.id || bf.id === di?.id || fixedIds.includes(bf.id))) continue
        for (const sn of snOpts) {
          if (sn && (sn.id === bf?.id || sn.id === lu?.id || sn.id === di?.id)) continue
          const flex: PlannedMeal[] = [
            ...(bf ? [{ slot: 'desayuno' as MealSlot, recipeId: bf.id, factor: factorFor(bf, 'desayuno', dayKcal) }] : []),
            ...(lu ? [{ slot: 'comida' as MealSlot, recipeId: lu.id, factor: factorFor(lu, 'comida', dayKcal) }] : []),
            ...(di ? [{ slot: 'cena' as MealSlot, recipeId: di.id, factor: factorFor(di, 'cena', dayKcal) }] : []),
            ...(sn ? [{ slot: 'snack' as MealSlot, recipeId: sn.id, factor: 1 }] : []),
          ]
          if (!flex.length) continue
          const sc = clamp(left.kcal / macrosOf(U, flex).kcal, 0.5, 1.6)
          const scaled = flex.map((m) => ({ ...m, factor: round(clamp(m.factor * sc, 0.5, 1.8)) }))
          const tot = macrosOf(U, scaled)
          const fatOver = p.dietMode === 'keto' ? 0 : Math.max(0, tot.fat - left.fat)
          const score =
            fatOver * 0.2 +
            Math.max(0, tot.netCarbs - left.carbs) * 10 +
            Math.max(0, left.protein - tot.protein) * 1.5 +
            Math.abs(tot.kcal - left.kcal) / 20 +
            (bf && bf.id === prevBf ? 6 : 0) + (lu && used.has(lu.id) ? 8 : 0) + (di && used.has(di.id) ? 8 : 0) + r() * 2 +
            favScore([bf, lu, di].filter(isFav).length, isFav(sn), [bf, lu, di, sn].filter((x) => x && !cooked.has(x.id)).length)
          if (!best || score < best.score) best = { meals: scaled, score }
        }
      }
  const fresh_ = best?.meals ?? []
  // Low-carb / normal: guarnición y recorte de grasa. En un menú nuevo, sobre todo el día (lotes incluidos);
  // al rehacer, solo sobre los platos nuevos y con lo que queda del día.
  if (adaptAll) return adaptDay(p, { ...t, kcal: dayKcal }, [...fixed, ...fresh_])
  const adapted = adaptDay(p, { ...t, kcal: Math.round(left.kcal), protein: Math.max(0, Math.round(left.protein)), carbLimit: Math.max(0, left.carbs) }, fresh_)
  return [...fixed, ...adapted]
}

const ORDER: MealSlot[] = ['desayuno', 'comida', 'snack', 'cena']
const sortMeals = (ms: PlannedMeal[]) => [...ms].sort((a, b) => ORDER.indexOf(a.slot) - ORDER.indexOf(b.slot))
const LOT_A = 'Lote A (lun-mié)', LOT_B = 'Lote B (jue-sáb)', LOT_C = 'Lote C (mié-jue)'

export function generatePlan(p: Profile, t: Targets, weekStart: string, seed = Date.now(), o: MenuOpts = {}, from = weekStart): MealPlan {
  const r = rng(seed)
  const pools = buildPools(p, r, o)
  const { batchLunch, U, fav } = pools
  // Lotes: A = lun-mar-mié, B = jue-vie-sáb, C = cenas de mié-jue; el domingo se cocina del día
  const lotA = batchLunch[0]
  const lotB = batchLunch.find((x) => x !== lotA) ?? lotA
  // El lote C cae en días de A y B: si ya hay favorita ahí y solo cabe una por día, que C no sea favorita
  const oneFav = favCap(pools) === 1 && (fav.has(lotA.id) || fav.has(lotB.id))
  const lotDinner = batchLunch.find((x) => x !== lotA && x !== lotB && !(oneFav && fav.has(x.id))) ?? batchLunch.find((x) => x !== lotA && x !== lotB) ?? lotA

  // Si empiezas a mitad de semana, solo se planifican los días desde 'from'. Cada lote se cocina el primer día que queda y cubre los días que quedan de él.
  const inRange = (i: number) => addDays(weekStart, i) >= from
  const lotDays = (idx: number[]) => idx.filter(inRange)
  const cookA = lotDays([0, 1, 2])[0], nA = lotDays([0, 1, 2]).length
  const cookB = lotDays([3, 4, 5])[0], nB = lotDays([3, 4, 5]).length
  const cookC = lotDays([2, 3])[0], nC = lotDays([2, 3]).length
  const plan: { date: string; fixed: PlannedMeal[] }[] = []
  for (let i = 0; i < 7; i++) {
    if (!inRange(i)) continue
    const fixed: PlannedMeal[] = []
    if (p.batchCooking && i < 6) {
      const lunch = i < 3 ? lotA : lotB
      fixed.push({ slot: 'comida', recipeId: lunch.id, factor: factorFor(lunch, 'comida', t.kcal), batchLabel: i < 3 ? LOT_A : LOT_B, cookToday: i === (i < 3 ? cookA : cookB), batchDays: i < 3 ? nA : nB })
    }
    if (p.batchCooking && (i === 2 || i === 3)) fixed.push({ slot: 'cena', recipeId: lotDinner.id, factor: factorFor(lotDinner, 'cena', t.kcal), batchLabel: LOT_C, cookToday: i === cookC, batchDays: nC })
    plan.push({ date: addDays(weekStart, i), fixed })
  }
  const usedFavs = new Set(plan.flatMap((d) => d.fixed.map((m) => m.recipeId)).filter((id) => fav.has(id)))
  const allowed = favSchedule(pools, plan, usedFavs)

  const days: DayMenu[] = []
  let prevBf = ''
  const used = new Set<string>() // platos del día (no lote) ya usados esta semana
  for (const { date, fixed } of plan) {
    const fill = (['desayuno', 'comida', 'cena', 'snack'] as MealSlot[]).filter((s) => !fixed.some((m) => m.slot === s))
    const meals = sortMeals(optimizeDay(p, t, pools, r, fixed, macrosOf(U, fixed), fill, t.kcal, prevBf, used, { used: usedFavs, allowed: allowed[date] }, true))
    prevBf = meals.find((m) => m.slot === 'desayuno')?.recipeId ?? prevBf
    for (const m of meals) {
      if (!m.batchLabel && (m.slot === 'comida' || m.slot === 'cena')) used.add(m.recipeId)
      if (fav.has(m.recipeId)) usedFavs.add(m.recipeId)
    }
    days.push({ date, meals })
  }
  return { weekStart, kcalTarget: t.kcal, days }
}

// ===== Rehacer el menú respetando lo que ya has registrado =====
export interface RebuildSummary {
  kept: number // comidas registradas que no se tocan
  rebuilt: number // comidas nuevas
  days: string[] // días que se rehacen
  pinnedSkipped: string[] // días fijados que se respetan
  keptLots: string[] // lotes ya cocinados que se mantienen
  newLots: string[] // lotes aún sin cocinar que cambian de receta
  excess: number // kcal por encima (+) o por debajo (−) del objetivo en los días pasados de la semana
  adj: number // kcal/día que se ajustan en lo que queda
}

/**
 * scope 'week': rehace desde hoy hasta el domingo (o la semana entera si es futura).
 * scope 'day': rehace solo ese día (los platos de lote se mantienen).
 * Nunca toca días pasados, comidas ya registradas ni días fijados (salvo que rehagas ese día a propósito).
 */
export function rebuildPlan(p: Profile, t: Targets, plan: MealPlan, logs: MealLog[], todayIso: string, scope: { kind: 'week' } | { kind: 'day'; date: string }, seed = Date.now(), o: MenuOpts = {}): { plan: MealPlan; summary: RebuildSummary } {
  const r = rng(seed)
  const pools = buildPools(p, r, o)
  const { U, fav } = pools
  const logOf = (d: string, slot: MealSlot) => logs.find((l) => l.id === `${d}|${slot}`)
  const dayLogs = (d: string) => logs.filter((l) => l.date === d)
  const loggedMac = (d: string): Mac => dayLogs(d).filter((l) => l.status !== 'saltado').reduce((a, l) => ({ kcal: a.kcal + l.kcal, protein: a.protein + l.protein, netCarbs: a.netCarbs + l.netCarbs, fat: a.fat + l.fat }), { ...ZERO })

  // Lotes ya cocinados: su día de cocinar ya pasó, o hoy ya lo registraste
  const cooked = new Set<string>()
  for (const d of plan.days) for (const m of d.meals) if (m.batchLabel && m.cookToday && (d.date < todayIso || logOf(d.date, m.slot))) cooked.add(m.batchLabel)

  // Compensación: días pasados de esta semana con al menos 3 comidas registradas
  const pastDays = plan.days.filter((d) => d.date < todayIso && dayLogs(d.date).filter((l) => l.slot !== 'extra').length >= 3)
  const excess = Math.round(pastDays.reduce((a, d) => a + loggedMac(d.date).kcal - t.kcal, 0))
  const remaining = plan.days.filter((d) => d.date >= todayIso).length || 1
  let adj = clamp(Math.round(-excess / remaining / 10) * 10, -200, 100)
  if (t.kcal + adj < t.bmr) adj = Math.min(0, t.bmr - t.kcal)

  const targets = scope.kind === 'day' ? [scope.date] : plan.days.filter((d) => d.date >= todayIso && !d.pinned).map((d) => d.date)
  const pinnedSkipped = scope.kind === 'week' ? plan.days.filter((d) => d.date >= todayIso && d.pinned).map((d) => d.date) : []

  // Semana: los lotes que aún no se han cocinado y caen enteros en los días a rehacer cambian de receta
  const newLotRecipe: Record<string, Recipe> = {}
  if (scope.kind === 'week') {
    const lots = [...new Set(plan.days.flatMap((d) => d.meals.filter((m) => m.batchLabel).map((m) => m.batchLabel!)))]
    const taken = new Set(plan.days.flatMap((d) => d.meals.filter((m) => m.batchLabel && cooked.has(m.batchLabel)).map((m) => m.recipeId)))
    for (const lot of lots) {
      if (cooked.has(lot)) continue
      const lotDays = plan.days.filter((d) => d.meals.some((m) => m.batchLabel === lot)).map((d) => d.date)
      if (!lotDays.every((d) => targets.includes(d))) continue
      const twoFavs = (x: Recipe) => favCap(pools) === 1 && fav.has(x.id) && [...taken].some((id) => fav.has(id))
      const pick = pools.batchLunch.find((x) => !taken.has(x.id) && !twoFavs(x)) ?? pools.batchLunch.find((x) => !taken.has(x.id)) ?? pools.batchLunch[0]
      if (pick) { newLotRecipe[lot] = pick; taken.add(pick.id) }
    }
  }

  let kept = 0, rebuilt = 0
  let prevBf = ''
  const used = new Set(plan.days.filter((d) => !targets.includes(d.date)).flatMap((d) => d.meals.filter((m) => !m.batchLabel && (m.slot === 'comida' || m.slot === 'cena')).map((m) => m.recipeId)))
  // Primero, lo que se queda en cada día a rehacer (registrado, lotes) y después los huecos
  const fixedOf: Record<string, { fixed: PlannedMeal[]; mac: Mac }> = {}
  for (const day of plan.days) {
    if (!targets.includes(day.date)) continue
    const fixed: PlannedMeal[] = []
    let fixedMac: Mac = loggedMac(day.date) // lo registrado (comidas y extras) cuenta con sus valores reales
    for (const m of day.meals) {
      if (logOf(day.date, m.slot)) { fixed.push(m); kept++; continue }
      if (m.batchLabel && (cooked.has(m.batchLabel) || scope.kind === 'day' || !newLotRecipe[m.batchLabel])) {
        fixed.push(m); const mm = mealMacros(m); fixedMac = { kcal: fixedMac.kcal + mm.kcal, protein: fixedMac.protein + mm.protein, netCarbs: fixedMac.netCarbs + mm.netCarbs, fat: fixedMac.fat + mm.fat }; continue
      }
      if (m.batchLabel && newLotRecipe[m.batchLabel]) {
        const rec = newLotRecipe[m.batchLabel]
        const nm: PlannedMeal = { slot: m.slot, recipeId: rec.id, factor: factorFor(rec, m.slot, t.kcal), batchLabel: m.batchLabel, cookToday: m.cookToday, batchDays: m.batchDays }
        fixed.push(nm); rebuilt++
        const mm = macrosOf(U, [nm]); fixedMac = { kcal: fixedMac.kcal + mm.kcal, protein: fixedMac.protein + mm.protein, netCarbs: fixedMac.netCarbs + mm.netCarbs, fat: fixedMac.fat + mm.fat }
      }
    }
    fixedOf[day.date] = { fixed, mac: fixedMac }
  }
  // Favoritas que ya salen esta semana (días que no se tocan y lo que se queda) no se repiten
  const usedFavs = new Set([
    ...plan.days.filter((d) => !targets.includes(d.date)).flatMap((d) => d.meals.map((m) => m.recipeId)),
    ...Object.values(fixedOf).flatMap((f) => f.fixed.map((m) => m.recipeId)),
  ].filter((id) => fav.has(id)))
  const allowed = favSchedule(pools, targets.map((d) => ({ date: d, fixed: fixedOf[d].fixed })), usedFavs)
  const days = plan.days.map((day) => {
    if (!targets.includes(day.date)) { prevBf = day.meals.find((m) => m.slot === 'desayuno')?.recipeId ?? prevBf; return day }
    const { fixed, mac: fixedMac } = fixedOf[day.date]
    // Huecos: las comidas sin registrar y sin lote. El snack solo si aún no hay nada registrado en ese hueco.
    const fill = (['desayuno', 'comida', 'cena', 'snack'] as MealSlot[]).filter((s) => !fixed.some((m) => m.slot === s))
    const meals = sortMeals(optimizeDay(p, t, pools, r, fixed, fixedMac, fill, t.kcal + adj, prevBf, used, { used: usedFavs, allowed: allowed[day.date] }))
    rebuilt += meals.length - fixed.length
    prevBf = meals.find((m) => m.slot === 'desayuno')?.recipeId ?? prevBf
    for (const m of meals) {
      if (!m.batchLabel && (m.slot === 'comida' || m.slot === 'cena')) used.add(m.recipeId)
      if (fav.has(m.recipeId)) usedFavs.add(m.recipeId)
    }
    return { ...day, meals }
  })
  const keptLots = [...cooked].filter((lot) => days.some((d) => targets.includes(d.date) && d.meals.some((m) => m.batchLabel === lot)))
  return { plan: { ...plan, days }, summary: { kept, rebuilt, days: targets, pinnedSkipped, keptLots, newLots: Object.keys(newLotRecipe), excess, adj } }
}

export function dayMacros(d: DayMenu) {
  return sumMacros(d.meals.map((m) => mealMacros(m)))
}

export interface ShopItem { food: string; name: string; grams: number; label: string; aisle: string }

// pors = null → solo yo; con raciones → toda la familia (platos + guarniciones)
export function shoppingList(plan: MealPlan, pors: Portion[] | null): ShopItem[] {
  const acc: Record<string, number> = {}
  for (const d of plan.days)
    for (const m of d.meals) {
      for (const [f, g] of mealIng(m)) acc[f] = (acc[f] ?? 0) + g * m.factor
      if (m.side) acc[m.side[0]] = (acc[m.side[0]] ?? 0) + m.side[1]
      for (const x of pors ?? []) {
        for (const [f, g] of memberIng(m, x).ing) acc[f] = (acc[f] ?? 0) + g * m.factor * x.plate
        const side = sideFor(m, x)
        if (side) acc[side.food] = (acc[side.food] ?? 0) + side.grams
      }
    }
  return Object.entries(acc)
    .map(([f, g]) => {
      const food = FOODS[f]
      const label = food.unit
        ? `${Math.ceil(g / food.unit.g)} ${food.unit.label}${Math.ceil(g / food.unit.g) > 1 ? (food.unit.label === 'ud' ? 's' : 's') : ''}`
        : g >= 1000 ? `${(Math.ceil(g / 100) / 10).toFixed(1)} kg` : `${Math.ceil(g / 10) * 10} g`
      return { food: f, name: food.name, grams: g, label, aisle: food.aisle }
    })
    .sort((a, b) => a.aisle.localeCompare(b.aisle) || a.name.localeCompare(b.name))
}
