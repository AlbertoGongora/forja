import { describe, expect, it } from 'vitest'
import { targets } from '../nutrition'
import { addDays } from '../dates'
import { fullDay, profile, weigh } from './fixtures'

const TODAY = '2026-12-10'

describe('objetivos diarios', () => {
  it('déficit razonable: entre el metabolismo basal y el gasto total', () => {
    const t = targets(profile(), [weigh('2026-12-07', 104)], [], TODAY)
    expect(t.kcal).toBeGreaterThanOrEqual(t.bmr)
    expect(t.kcal).toBeLessThan(t.tdee)
    expect(t.source).toBe('mifflin')
  })

  it('keto: carbohidratos netos como máximo 30 g', () => {
    const t = targets(profile(), [weigh('2026-12-07', 104)], [], TODAY)
    expect(t.carbLimit).toBeLessThanOrEqual(30)
  })

  it('low-carb y normal permiten más carbohidratos que keto', () => {
    const keto = targets(profile(), [], [], TODAY).carbLimit
    const low = targets(profile({ dietMode: 'lowcarb' as any }), [], [], TODAY).carbLimit
    const normal = targets(profile({ dietMode: 'normal' as any }), [], [], TODAY).carbLimit
    expect(low).toBeGreaterThan(keto)
    expect(normal).toBeGreaterThan(low)
  })

  it('proteína por peso de referencia sin % de grasa, y por masa magra (2,2 g/kg) con él', () => {
    const sin = targets(profile(), [weigh('2026-12-07', 104)], [], TODAY)
    expect(sin.protein).toBeGreaterThan(120)
    expect(sin.protein).toBeLessThan(200)
    const con = targets(profile(), [{ date: '2026-12-09', weightKg: 104, bodyFatPct: 35 }], [], TODAY)
    expect(con.source).toBe('katch')
    expect(con.protein).toBe(Math.round(con.leanKg! * 2.2))
  })

  it('reajuste semanal: si te pasaste, resta como mucho 200 kcal/día y nunca baja del basal', () => {
    const p = profile({ createdAt: '2026-11-23', programStart: '2026-11-23' })
    const base = targets(p, [], [], TODAY)
    const meals = [0, 1, 2, 3, 4, 5, 6].flatMap((i) => fullDay(addDays('2026-11-30', i), base.kcal + 1000))
    const t = targets(p, [], meals, TODAY)
    expect(t.weekAdj).toBe(Math.min(200, t.baseKcal - t.bmr))
    expect(t.kcal).toBe(t.baseKcal - t.weekAdj!)
    expect(t.kcal).toBeGreaterThanOrEqual(t.bmr)
  })

  it('con margen sobre el basal, el reajuste se queda en 200 kcal/día', () => {
    const p = profile({ createdAt: '2026-11-23', programStart: '2026-11-23', activity: 1.55 })
    const base = targets(p, [], [], TODAY)
    const meals = [0, 1, 2, 3, 4, 5, 6].flatMap((i) => fullDay(addDays('2026-11-30', i), base.kcal + 1000))
    expect(base.kcal - base.bmr).toBeGreaterThan(200)
    expect(targets(p, [], meals, TODAY).weekAdj).toBe(200)
  })

  it('sin reajuste si la semana pasada fue anterior a tu día de inicio', () => {
    const base = targets(profile(), [], [], TODAY)
    const meals = [0, 1, 2, 3, 4, 5, 6].flatMap((i) => fullDay(addDays('2026-11-30', i), base.kcal + 1000))
    expect(targets(profile(), [], meals, TODAY).weekAdj).toBeUndefined()
  })

  it('sin reajuste con menos de 4 días completos registrados', () => {
    const p = profile({ createdAt: '2026-11-23', programStart: '2026-11-23' })
    const base = targets(p, [], [], TODAY)
    const meals = [0, 1, 2].flatMap((i) => fullDay(addDays('2026-11-30', i), base.kcal + 1500))
    expect(targets(p, [], meals, TODAY).weekAdj).toBeUndefined()
  })
})
