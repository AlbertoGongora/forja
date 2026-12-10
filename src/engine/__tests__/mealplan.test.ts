import { describe, expect, it } from 'vitest'
import { dayMacros, generatePlan, rebuildPlan, shoppingList } from '../mealplan'
import { targets } from '../nutrition'
import { REC, RECIPES, mealMacros, removeIng, restoreIng, addIng, removalCheck, mealIng } from '../recipes'
import { fullDay, profile } from './fixtures'
import type { PlannedMeal } from '../../types'

const WS = '2026-12-14'
const SEEDS = Array.from({ length: 25 }, (_, i) => i + 1)
const MAINS = ['desayuno', 'comida', 'cena']

describe('generar la semana', () => {
  for (const mode of ['keto', 'lowcarb', 'normal'] as const) {
    it(`${mode}: cada día cuadra calorías (±6 %), no pasa el límite de carbohidratos y llega a la proteína`, () => {
      const p = profile({ dietMode: mode })
      const t = targets(p, [], [], '2026-12-10')
      for (const s of SEEDS) {
        const plan = generatePlan(p, t, WS, s)
        expect(plan.days).toHaveLength(7)
        for (const d of plan.days) {
          const m = dayMacros(d)
          expect(m.kcal / t.kcal).toBeGreaterThan(0.94)
          expect(m.kcal / t.kcal).toBeLessThan(1.06)
          expect(m.netCarbs).toBeLessThanOrEqual(t.carbLimit)
          expect(m.protein / t.protein).toBeGreaterThan(mode === 'normal' ? 0.85 : 0.9)
        }
      }
    })
  }

  it('nunca repite el mismo plato principal dos veces en un día', () => {
    const p = profile(); const t = targets(p, [], [], '2026-12-10')
    for (const s of SEEDS)
      for (const d of generatePlan(p, t, WS, s).days) {
        const ids = d.meals.filter((m) => MAINS.includes(m.slot)).map((m) => m.recipeId)
        expect(new Set(ids).size).toBe(ids.length)
      }
  })

  it('los platos descartados no salen nunca', () => {
    const p0 = profile(); const t = targets(p0, [], [], '2026-12-10')
    const banned = generatePlan(p0, t, WS, 1).days.flatMap((d) => d.meals.map((m) => m.recipeId)).slice(0, 6)
    const p = profile({ bannedRecipes: banned })
    for (const s of SEEDS) for (const d of generatePlan(p, t, WS, s).days) for (const m of d.meals) expect(banned).not.toContain(m.recipeId)
  })

  it('favoritas: cada una como mucho una vez por semana (un lote cuenta una vez) y con ≤7 favoritas, nunca dos el mismo día', () => {
    const keto = RECIPES.filter((r) => r.slots.some((s) => s === 'comida' || s === 'cena')).slice(0, 4).map((r) => r.id)
    const p = profile({ favRecipes: keto }); const t = targets(p, [], [], '2026-12-10')
    for (const s of SEEDS) {
      const plan = generatePlan(p, t, WS, s, { mode: 'fav' })
      const seen: Record<string, Set<string>> = {}
      for (const d of plan.days) {
        const favsToday = d.meals.filter((m) => MAINS.includes(m.slot) && keto.includes(m.recipeId))
        expect(favsToday.length).toBeLessThanOrEqual(1)
        for (const m of favsToday) (seen[m.recipeId] ??= new Set()).add(m.batchLabel ?? d.date)
      }
      for (const id in seen) expect(seen[id].size).toBe(1)
    }
  })

  it('empezando un jueves: solo jueves-domingo, el lote se cocina el jueves para 3 días', () => {
    const p = profile({ mealStart: '2026-12-17', createdAt: '2026-12-17' }); const t = targets(p, [], [], '2026-12-17')
    const plan = generatePlan(p, t, WS, 3, {}, '2026-12-17')
    expect(plan.days.map((d) => d.date)).toEqual(['2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'])
    const lotB = plan.days.flatMap((d) => d.meals.filter((m) => m.batchLabel?.startsWith('Lote B')).map((m) => ({ d: d.date, m })))
    expect(lotB.filter((x) => x.m.cookToday).map((x) => x.d)).toEqual(['2026-12-17'])
    expect(lotB.every((x) => x.m.batchDays === 3)).toBe(true)
    const lotC = plan.days.flatMap((d) => d.meals.filter((m) => m.batchLabel?.startsWith('Lote C')))
    expect(lotC).toHaveLength(1)
    expect(lotC[0].cookToday && lotC[0].batchDays).toBe(1)
  })

  it('empezando en lunes: lotes completos como siempre (A lun 3 días, B jue 3 días, C mié 2 días)', () => {
    const p = profile(); const t = targets(p, [], [], '2026-12-10')
    const plan = generatePlan(p, t, WS, 3)
    const cook = plan.days.flatMap((d) => d.meals.filter((m) => m.cookToday).map((m) => `${d.date} ${m.batchLabel?.slice(0, 6)} ${m.batchDays}`))
    expect(cook).toEqual(['2026-12-14 Lote A 3', '2026-12-16 Lote C 2', '2026-12-17 Lote B 3'])
  })

  it('lista de la compra de una semana parcial: solo lo de esos días', () => {
    const p = profile(); const t = targets(p, [], [], '2026-12-10')
    const full = shoppingList(generatePlan(p, t, WS, 7), null).reduce((a, x) => a + x.grams, 0)
    const part = shoppingList(generatePlan(p, t, WS, 7, {}, '2026-12-17'), null).reduce((a, x) => a + x.grams, 0)
    expect(part).toBeGreaterThan(0)
    expect(part).toBeLessThan(full * 0.75)
  })
})

describe('rehacer la semana', () => {
  it('no toca días pasados ni comidas registradas, y nunca baja del basal', () => {
    const p = profile(); const t = targets(p, [], [], '2026-12-16')
    const plan = generatePlan(p, t, WS, 5)
    const logs = [...fullDay('2026-12-14', t.kcal + 900), ...fullDay('2026-12-15', t.kcal + 900)]
    const { plan: np, summary } = rebuildPlan(p, t, plan, logs, '2026-12-16', { kind: 'week' }, 9)
    for (const d of ['2026-12-14', '2026-12-15']) expect(np.days.find((x) => x.date === d)).toEqual(plan.days.find((x) => x.date === d))
    expect(summary.adj).toBeLessThan(0)
    expect(t.kcal + summary.adj).toBeGreaterThanOrEqual(t.bmr)
  })
})

describe('quitar y añadir alimentos', () => {
  const meal = (): PlannedMeal => ({ slot: 'desayuno', recipeId: 'revuelto-champis', factor: 1 })
  it('existe la receta de prueba', () => expect(REC['revuelto-champis']).toBeDefined())

  it('quitar con reajuste mantiene las kcal del plato (±5 %)', () => {
    const m = meal(); const before = mealMacros(m).kcal
    expect(removalCheck(m, 'champinon')).toBe('ok')
    const after = mealMacros(removeIng(m, 'champinon', true)).kcal
    expect(Math.abs(after - before) / before).toBeLessThan(0.05)
    expect(mealIng(removeIng(m, 'champinon', true)).map(([f]) => f)).not.toContain('champinon')
  })

  it('quitar sin reajustar baja las kcal; volver a añadirlo lo deja como estaba', () => {
    const m = meal(); const removed = removeIng(m, 'champinon', false)
    expect(mealMacros(removed).kcal).toBeLessThan(mealMacros(m).kcal)
    expect(mealMacros(restoreIng(removed, 'champinon'))).toEqual(mealMacros(m))
  })

  it('la fuente principal de proteína no se reajusta: pide sustituir', () => {
    expect(removalCheck(meal(), 'huevo')).toBe('protein')
    const r = removeIng(meal(), 'huevo', true)
    expect(mealMacros(r).protein).toBeLessThan(mealMacros(meal()).protein)
  })

  it('añadir un alimento suma sus macros', () => {
    const m = meal(); const a = addIng(m, 'espinaca', 50)
    expect(mealMacros(a).kcal).toBeGreaterThan(mealMacros(m).kcal)
    expect(mealIng(a).some(([f]) => f === 'espinaca')).toBe(true)
  })
})
