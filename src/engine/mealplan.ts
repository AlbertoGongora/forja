import type { DayMenu, MealPlan, MealSlot, PlannedMeal, Profile } from '../types'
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
    const meal: PlannedMeal = { slot: target.slot, recipeId: rec.id, factor, side, fatTrim: target.fatTrim, batchLabel: wholeBatch ? target.batchLabel : undefined, cookToday: wholeBatch ? target.cookToday : undefined }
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
      if (wholeBatch && inLot(m)) return { ...next, batchLabel: m.batchLabel, cookToday: m.cookToday, subs: undefined }
      if (d.date === date && m.slot === target.slot) {
        if (m.cookToday && m.batchLabel) passCook = true
        return { ...next, batchLabel: undefined, cookToday: undefined, subs: undefined }
      }
      if (passCook && inLot(m)) { passCook = false; return { ...m, cookToday: true } }
      return m
    }),
  }))
  return { ...plan, days }
}

export function generatePlan(p: Profile, t: Targets, weekStart: string, seed = Date.now()): MealPlan {
  const r = rng(seed)
  const ok = (rec: Recipe) => recipeAllowed(p, rec)
  // Primero las recetas de su gusto; si no llegan al mínimo para variar, se completa con las más cercanas
  const pool = (slot: MealSlot, batch?: boolean, min = 3) => {
    const base = RECIPES.filter((x) => x.slots.includes(slot) && ok(x) && (batch === undefined || x.batch === batch))
    const liked = shuffle(base.filter((x) => !recipeTaste(p, x)), r)
    if (liked.length >= min) return liked
    const rest = shuffle(base.filter((x) => recipeTaste(p, x)), r).sort((a, b) => levelOf(a) - levelOf(b))
    return [...liked, ...rest].slice(0, Math.max(min, liked.length))
  }

  const breakfasts = pool('desayuno')
  const quick = pool('cena', false, 5)
  const snacks = pool('snack')
  const U: Record<string, ReturnType<typeof recipeMacros>> = Object.fromEntries(RECIPES.map((x) => [x.id, recipeMacros(x)]))
  const density = (x: Recipe) => (U[x.id].netCarbs / U[x.id].kcal) * 700 // HC por cada 700 kcal
  // En keto, los lotes (que no se pueden ajustar día a día) se eligen entre los más bajos en hidratos
  let batchLunch = pool('comida', true)
  if (p.dietMode === 'keto') { const low = batchLunch.filter((x) => density(x) <= 12); if (low.length >= 3) batchLunch = low }

  // Lotes: A = lun-mar-mié, B = jue-vie-sáb, domingo se cocina del día
  const lotA = batchLunch[0]
  const lotB = batchLunch[1] ?? batchLunch[0]
  const lotDinner = batchLunch[2] ?? batchLunch[0]

  const macrosOf = (ms: PlannedMeal[]) => {
    let kcal = 0, protein = 0, netCarbs = 0
    for (const m of ms) { const u = U[m.recipeId]; kcal += u.kcal * m.factor; protein += u.protein * m.factor; netCarbs += u.netCarbs * m.factor }
    return { kcal, protein, netCarbs }
  }

  const days: DayMenu[] = []
  let prevBf = ''
  const used = new Set<string>() // platos del día (no lote) ya usados esta semana
  for (let i = 0; i < 7; i++) {
    const date = addDays(weekStart, i)

    // Comida: lote (fijo) o del día (la elige el optimizador)
    let lunchFixed: PlannedMeal | null = null
    if (p.batchCooking && i < 6) {
      const lunch = i < 3 ? lotA : lotB
      lunchFixed = { slot: 'comida', recipeId: lunch.id, factor: factorFor(lunch, 'comida', t.kcal), batchLabel: i < 3 ? 'Lote A (lun-mié)' : 'Lote B (jue-sáb)', cookToday: i === 0 || i === 3 }
    }
    // Cena: lote los miércoles y jueves; si no, la elige el optimizador
    let dinnerFixed: PlannedMeal | null = null
    if (p.batchCooking && (i === 2 || i === 3)) dinnerFixed = { slot: 'cena', recipeId: lotDinner.id, factor: factorFor(lotDinner, 'cena', t.kcal), batchLabel: 'Lote C (mié-jue)', cookToday: i === 2 }

    const fresh = (list: Recipe[], n: number, avoid: string[]) => {
      const a = list.filter((x) => !used.has(x.id) && !avoid.includes(x.id))
      return (a.length >= 3 ? a : list.filter((x) => !avoid.includes(x.id))).slice(0, n)
    }
    const lunchOpts: (Recipe | null)[] = lunchFixed ? [null] : fresh(quick.filter((x) => x.slots.includes('comida')), 6, [])
    const dinnerOpts: (Recipe | null)[] = dinnerFixed ? [null] : fresh(quick, 8, lunchFixed ? [lunchFixed.recipeId] : [])

    // Optimizador: prueba desayuno × comida del día × cena × (snack o nada) y ajusta raciones.
    // Penaliza pasarse de hidratos, quedarse corto de proteína, desviarse de kcal y repetir platos.
    let best: { meals: PlannedMeal[]; score: number } | null = null
    for (const bf of breakfasts)
      for (const lu of lunchOpts)
        for (const di of dinnerOpts) {
          if (lu && di && lu.id === di.id) continue
          for (const sn of [null, ...snacks]) {
            const fixed = [lunchFixed, dinnerFixed].filter(Boolean) as PlannedMeal[]
            const flex: PlannedMeal[] = [
              { slot: 'desayuno', recipeId: bf.id, factor: factorFor(bf, 'desayuno', t.kcal) },
              ...(lu ? [{ slot: 'comida' as MealSlot, recipeId: lu.id, factor: factorFor(lu, 'comida', t.kcal) }] : []),
              ...(di ? [{ slot: 'cena' as MealSlot, recipeId: di.id, factor: factorFor(di, 'cena', t.kcal) }] : []),
              ...(sn ? [{ slot: 'snack' as MealSlot, recipeId: sn.id, factor: 1 }] : []),
            ]
            const sc = clamp((t.kcal - macrosOf(fixed).kcal) / macrosOf(flex).kcal, 0.6, 1.6)
            const scaled = flex.map((m) => ({ ...m, factor: round(clamp(m.factor * sc, 0.5, 1.8)) }))
            const meals = [...scaled, ...fixed]
            const tot = macrosOf(meals)
            const fatOver = p.dietMode === 'keto' ? 0 : Math.max(0, (tot.kcal - tot.protein * 4 - tot.netCarbs * 4) / 9 - t.fat)
            const score =
              fatOver * 0.2 +
              Math.max(0, tot.netCarbs - t.carbLimit) * 10 +
              Math.max(0, t.protein - tot.protein) * 1.5 +
              Math.abs(tot.kcal - t.kcal) / 20 +
              (bf.id === prevBf ? 6 : 0) + (lu && used.has(lu.id) ? 8 : 0) + (di && used.has(di.id) ? 8 : 0) + r() * 2
            if (!best || score < best.score) best = { meals, score }
          }
        }
    const order: MealSlot[] = ['desayuno', 'comida', 'snack', 'cena']
    const meals = adaptDay(p, t, best!.meals.sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot)))
    prevBf = meals[0].recipeId
    for (const m of meals) if (!m.batchLabel && (m.slot === 'comida' || m.slot === 'cena')) used.add(m.recipeId)
    days.push({ date, meals })
  }
  return { weekStart, kcalTarget: t.kcal, days }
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
