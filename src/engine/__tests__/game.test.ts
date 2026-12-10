import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { addDays } from '../dates'
import { bossFor, encounterFor } from '../encounters'
import { computeGame, levelFrom, xpToReach } from '../game'
import { generatePlan } from '../mealplan'
import { targets } from '../nutrition'
import { planSession } from '../program'
import { mealMacros } from '../recipes'
import { profile } from './fixtures'
import type { BodyLog, MealLog, MealPlan, Profile, Session } from '../../types'

/** Días «perfectos»: sesión hecha con todo completado, todas las comidas registradas y pesaje */
function perfect(p: Profile, dates: string[], plan: MealPlan) {
  const sessions: Session[] = []
  const meals: MealLog[] = []
  const body: BodyLog[] = []
  for (const d of dates) {
    const s = planSession(p, d, [])
    if (s) sessions.push({ ...s, status: 'hecha', blocks: s.blocks.map((b) => (b.kind === 'fuerza' ? { ...b, sets: b.sets.map((x) => ({ ...x, reps: 10, weight: 20, done: true })) } : { ...b, done: true })) as Session['blocks'] })
    for (const m of plan.days.find((x) => x.date === d)?.meals ?? []) {
      const mac = mealMacros(m)
      meals.push({ id: `${d}|${m.slot}`, date: d, slot: m.slot, status: 'comido', kcal: mac.kcal, protein: mac.protein, netCarbs: mac.netCarbs, fat: mac.fat })
    }
    body.push({ date: d, weightKg: 104 })
  }
  return { sessions, meals, body }
}

describe('niveles', () => {
  it('la XP necesaria crece con el nivel y levelFrom es coherente', () => {
    for (let l = 2; l < 60; l++) {
      expect(xpToReach(l)).toBeGreaterThan(xpToReach(l - 1))
      expect(levelFrom(xpToReach(l))).toBe(l)
      expect(levelFrom(xpToReach(l) - 1)).toBe(l - 1)
    }
  })
})

describe('jefe semanal', () => {
  it('empezando un jueves, solo cuentan jueves y viernes', () => {
    const p = profile({ createdAt: '2026-12-10', mealStart: '2026-12-10' })
    const b = bossFor(p, '2026-12-07', '2026-12-10', [], [], [], [], 1)
    expect(b.days.map((d) => d.date)).toEqual(['2026-12-10', '2026-12-11'])
  })

  it('semana parcial alcanzable: si haces todo jueves y viernes, ganas el trofeo de oro', () => {
    const p = profile({ createdAt: '2026-12-10', mealStart: '2026-12-10' })
    const t = targets(p, [], [], '2026-12-10')
    const plan = generatePlan(p, t, '2026-12-07', 4, {}, '2026-12-10')
    const { sessions, meals, body } = perfect(p, ['2026-12-10', '2026-12-11'], plan)
    const b = bossFor(p, '2026-12-07', '2026-12-11', sessions, meals, body, [plan], 1)
    expect(b.pct).toBe(1)
    expect(b.rarity).toBe('oro')
    expect(b.defeated).toBe(true)
  })

  it('empezando en sábado, esa semana no tiene jefe (0 días)', () => {
    const p = profile({ createdAt: '2026-12-12', mealStart: '2026-12-12' })
    expect(bossFor(p, '2026-12-07', '2026-12-12', [], [], [], [], 1).days).toHaveLength(0)
  })

  it('un día sin hacer nada no se cuenta como completado', () => {
    const p = profile()
    const t = targets(p, [], [], '2026-12-07')
    const plan = generatePlan(p, t, '2026-12-07', 4)
    const e = encounterFor(p, '2026-12-07', [], [], [], [plan], 1)
    expect(e.enemies.length).toBeGreaterThan(0)
    expect(e.cleared).toBe(false)
  })
})

describe('partida completa', () => {
  // el juego calcula con «hoy»: se fija el lunes siguiente para que la semana esté cerrada
  beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(2026, 11, 14, 10)) })
  afterEach(() => vi.useRealTimers())

  it('una semana perfecta da XP, sube de nivel y deja trofeo de oro', () => {
    const p = profile()
    const t = targets(p, [], [], '2026-12-07')
    const plan = generatePlan(p, t, '2026-12-07', 4)
    const days = Array.from({ length: 7 }, (_, i) => addDays('2026-12-07', i))
    const { sessions, meals, body } = perfect(p, days, plan)
    const empty = computeGame(p, [], [], [], [plan], t)
    const g = computeGame(p, sessions, body, meals, [plan], t)
    expect(g.xp).toBeGreaterThan(empty.xp)
    expect(g.level).toBeGreaterThan(1)
    expect(g.trophies.map((x) => [x.weekStart, x.rarity])).toEqual([['2026-12-07', 'oro']])
  })

  it('con más datos registrados, el nivel nunca baja', () => {
    const p = profile()
    const t = targets(p, [], [], '2026-12-07')
    const plan = generatePlan(p, t, '2026-12-07', 4)
    let prev = 0
    for (let n = 1; n <= 7; n++) {
      const days = Array.from({ length: n }, (_, i) => addDays('2026-12-07', i))
      const { sessions, meals, body } = perfect(p, days, plan)
      const g = computeGame(p, sessions, body, meals, [plan], t)
      expect(g.xp).toBeGreaterThanOrEqual(prev)
      prev = g.xp
    }
  })
})
