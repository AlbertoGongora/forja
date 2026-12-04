import type { DayMenu, MealPlan, MealSlot, PlannedMeal, Profile } from '../types'
import { addDays } from './dates'
import { FOODS } from './foods'
import { REC, RECIPES, mealIng, mealMacros, recipeMacros, sumMacros, type Recipe } from './recipes'
import type { Targets } from './nutrition'
import { memberIng, sideFor, type Portion } from './household'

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
  return !rec.ing.some(([f]) => p.dislikedFoods.some((d) => FOODS[f].name.toLowerCase().includes(d.toLowerCase())))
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
    const factor = round(clamp(cur.kcal / recipeMacros(rec).kcal, 0.5, 2))
    const meal: PlannedMeal = { slot: target.slot, recipeId: rec.id, factor, batchLabel: wholeBatch ? target.batchLabel : undefined, cookToday: wholeBatch ? target.cookToday : undefined }
    const mac = mealMacros(meal)
    const dayCarbs = round(restMac.netCarbs + mac.netCarbs)
    const dayProtein = Math.round(restMac.protein + mac.protein)
    const reasons: string[] = []
    if (dayCarbs > t.carbLimit) reasons.push(`te pasas ${round(dayCarbs - t.carbLimit)} g de HC`)
    if (mac.protein < cur.protein * 0.8 && dayProtein < t.protein * 0.9) reasons.push(`se queda corto de proteína (${Math.round(mac.protein - cur.protein)} g)`)
    if (wholeBatch && !rec.batch) reasons.push('no aguanta varios días en táper')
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
  const pool = (slot: MealSlot, batch?: boolean) =>
    shuffle(RECIPES.filter((x) => x.slots.includes(slot) && ok(x) && (batch === undefined || x.batch === batch)), r)

  const breakfasts = pool('desayuno')
  const batchLunch = pool('comida', true)
  const quick = pool('cena', false)
  const snacks = pool('snack')

  // Lotes: A = lun-mar-mié, B = jue-vie-sáb, domingo se cocina del día
  const lotA = batchLunch[0]
  const lotB = batchLunch[1] ?? batchLunch[0]
  const lotDinner = batchLunch[2] ?? batchLunch[0]

  const days: DayMenu[] = []
  let prevBf = ''
  for (let i = 0; i < 7; i++) {
    const date = addDays(weekStart, i)

    let lunch: Recipe, lunchLabel: string | undefined, cookLunch = true
    if (p.batchCooking && i < 6) {
      lunch = i < 3 ? lotA : lotB
      lunchLabel = i < 3 ? 'Lote A (lun-mié)' : 'Lote B (jue-sáb)'
      cookLunch = i === 0 || i === 3
    } else lunch = quick[(i + 3) % quick.length]
    const lunchMeal: PlannedMeal = { slot: 'comida', recipeId: lunch.id, factor: factorFor(lunch, 'comida', t.kcal), batchLabel: lunchLabel, cookToday: cookLunch }

    // Cenas: rápidas, salvo mié y jue que tiran de un lote cocinado el miércoles
    let dinner: Recipe, dinnerLabel: string | undefined, cookDinner = true
    if (p.batchCooking && (i === 2 || i === 3)) {
      dinner = lotDinner
      dinnerLabel = 'Lote C (mié-jue)'
      cookDinner = i === 2
    } else dinner = quick[i % quick.length]
    const dinnerBatch = !!dinnerLabel
    const dinnerMeal: PlannedMeal = { slot: 'cena', recipeId: dinner.id, factor: factorFor(dinner, 'cena', t.kcal), batchLabel: dinnerLabel, cookToday: cookDinner }

    // Optimizador: prueba cada desayuno × (snack o nada) y ajusta raciones.
    // Penaliza pasarse de carbos, quedarse corto de proteína, desviarse de kcal y repetir desayuno.
    let best: { meals: PlannedMeal[]; score: number } | null = null
    for (const bf of breakfasts) {
      for (const sn of [null, ...snacks]) {
        const fixed = [lunchMeal, ...(dinnerBatch ? [dinnerMeal] : [])]
        const flex: PlannedMeal[] = [
          { slot: 'desayuno', recipeId: bf.id, factor: factorFor(bf, 'desayuno', t.kcal) },
          ...(dinnerBatch ? [] : [dinnerMeal]),
          ...(sn ? [{ slot: 'snack' as MealSlot, recipeId: sn.id, factor: 1 }] : []),
        ]
        const fixedK = sumMacros(fixed.map((m) => recipeMacros(REC[m.recipeId], m.factor))).kcal
        const flexK = sumMacros(flex.map((m) => recipeMacros(REC[m.recipeId], m.factor))).kcal
        const s = clamp((t.kcal - fixedK) / flexK, 0.6, 1.6)
        const scaled = flex.map((m) => ({ ...m, factor: round(clamp(m.factor * s, 0.5, 1.8)) }))
        const meals = [scaled[0], lunchMeal, ...(dinnerBatch ? [dinnerMeal] : []), ...scaled.slice(1)]
        const tot = sumMacros(meals.map((m) => recipeMacros(REC[m.recipeId], m.factor)))
        const score =
          Math.max(0, tot.netCarbs - t.carbLimit) * 4 +
          Math.max(0, t.protein - tot.protein) * 1.5 +
          Math.abs(tot.kcal - t.kcal) / 20 +
          (bf.id === prevBf ? 6 : 0) + r() * 2
        if (!best || score < best.score) best = { meals, score }
      }
    }
    const order: MealSlot[] = ['desayuno', 'comida', 'snack', 'cena']
    const meals = best!.meals.sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot))
    prevBf = meals[0].recipeId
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
