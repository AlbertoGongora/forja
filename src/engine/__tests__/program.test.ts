import { describe, expect, it } from 'vitest'
import { addDays } from '../dates'
import { cooldownFor, dayType, effective, extraBlock, phaseFor, planSession, weekNumber } from '../program'
import { EX, EXERCISES } from '../exercises'
import { INJURIES } from '../injuries'
import { profile } from './fixtures'
import type { MetconBlock } from '../../types'

const WEEK = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13']

describe('calendario y fases', () => {
  it('con 3 días (L-X-V) los tres son de fuerza y el resto descanso', () => {
    const p = profile()
    expect(WEEK.map((d) => dayType(p, d).type)).toEqual(['fuerza', 'descanso', 'fuerza', 'descanso', 'fuerza', 'descanso', 'descanso'])
  })

  it('con 5 días: 3 de fuerza y 2 de cardio, y nunca fuerza dos días seguidos', () => {
    const p = profile({ trainingDays: [1, 2, 3, 4, 5] })
    const types = WEEK.map((d) => dayType(p, d).type)
    expect(types.filter((x) => x === 'fuerza')).toHaveLength(3)
    expect(types.filter((x) => x === 'cardio')).toHaveLength(2)
    for (let i = 1; i < types.length; i++) expect(types[i] === 'fuerza' && types[i - 1] === 'fuerza').toBe(false)
  })

  it('las semanas cuentan desde el lunes de inicio y suman el salto por experiencia', () => {
    expect(weekNumber(profile(), '2026-12-09')).toBe(1)
    expect(weekNumber(profile(), '2026-12-21')).toBe(3)
    expect(weekNumber(profile({ weekOffset: 4 }), '2026-12-09')).toBe(5)
  })

  it('las primeras semanas son suaves (RPE ≤ 6) y el volumen sube después', () => {
    expect(phaseFor(1).rpe).toBeLessThanOrEqual(6)
    expect(phaseFor(1).sets).toBeLessThanOrEqual(phaseFor(6).sets)
  })
})

describe('sesiones', () => {
  it('no hay sesiones antes del día de inicio', () => {
    const p = profile({ createdAt: '2026-12-10', mealStart: '2026-12-10' })
    expect(planSession(p, '2026-12-07', [])).toBeNull()
    expect(planSession(p, '2026-12-09', [])).toBeNull()
    expect(planSession(p, '2026-12-11', [])).not.toBeNull()
  })

  it('empezando un jueves, el viernes usa la plantilla 1 (Fuerza A); empezando el lunes, la 3', () => {
    expect(planSession(profile({ createdAt: '2026-12-10' }), '2026-12-11', [])!.title).toMatch(/^Fuerza A/)
    expect(planSession(profile(), '2026-12-11', [])!.title).toMatch(/^Fuerza C/)
    expect(planSession(profile({ createdAt: '2026-12-10' }), '2026-12-16', [])!.title).toMatch(/^Fuerza B/) // la semana siguiente vuelve al calendario normal
  })

  it('respeta lesiones y vetados: ningún ejercicio de fuerza vetado en la sesión', () => {
    const p = profile({ bannedExercises: ['prensa', 'jalon-neutro'] })
    for (const d of ['2026-12-07', '2026-12-09', '2026-12-11'])
      for (const b of planSession(p, d, [])!.blocks) expect(effective(p).banned).not.toContain(b.exerciseId)
  })

  it('los ejercicios de la sesión existen en el catálogo', () => {
    for (const d of WEEK) for (const b of planSession(profile(), d, [])?.blocks ?? []) expect(EX[b.exerciseId]).toBeDefined()
  })
})

describe('modo híbrido (metcon)', () => {
  const dates = Array.from({ length: 60 }, (_, i) => addDays('2026-12-07', i))
  const metcons = (p: ReturnType<typeof profile>) => dates.map((d) => planSession(p, d, [])?.blocks.find((b): b is MetconBlock => b.kind === 'metcon')).filter((x): x is MetconBlock => !!x)

  it('en modo Gimnasio no hay metcon nunca', () => {
    expect(metcons(profile())).toHaveLength(0)
  })

  it('en Híbrido hay metcon el 2.º y 3.er día de fuerza (2 por semana con 3 días)', () => {
    const p = profile({ trainingStyle: 'hibrido' })
    expect(planSession(p, '2026-12-07', [])!.blocks.some((b) => b.kind === 'metcon')).toBe(false)
    expect(planSession(p, '2026-12-09', [])!.blocks.some((b) => b.kind === 'metcon')).toBe(true)
    expect(planSession(p, '2026-12-11', [])!.blocks.some((b) => b.kind === 'metcon')).toBe(true)
  })

  it('para cada lesión del catálogo, ningún ejercicio del metcon carga esa articulación ni está vetado', () => {
    for (const inj of INJURIES) {
      const p = profile({ trainingStyle: 'hibrido', injuries: [inj.id] })
      const fx = effective(p)
      for (const mc of metcons(p)) {
        expect(mc.items.length).toBeGreaterThanOrEqual(2)
        for (const it of mc.items) {
          expect(fx.banned).not.toContain(it.exerciseId)
          expect(EX[it.exerciseId].stress.some((j) => fx.joints.includes(j))).toBe(false)
        }
      }
    }
  })

  it('el metcon dura 8 min al principio y no más de 12', () => {
    const ms = metcons(profile({ trainingStyle: 'hibrido' }))
    expect(ms[0].minutes).toBe(8)
    for (const m of ms) expect(m.minutes).toBeLessThanOrEqual(12)
  })
})

describe('ejercicios añadidos y vuelta a la calma', () => {
  it('un ejercicio añadido a mano crea el bloque del tipo correcto', () => {
    const p = profile()
    expect(extraBlock(p, 'thruster', [], '2026-12-09').kind).toBe('fuerza')
    expect(extraBlock(p, 'assault-bike', [], '2026-12-09').kind).toBe('cardio')
    const est = extraBlock(p, 'est-cuadriceps', [], '2026-12-09')
    expect(est.kind === 'movilidad' && est.targetReps).toBe('30 s/lado')
  })

  it('los explosivos conservan su tempo', () => {
    const b = extraBlock(profile(), 'kb-swing', [], '2026-12-09')
    expect(b.kind === 'fuerza' && b.tempo).toBe('explosivo')
  })

  it('la vuelta a la calma recomienda estiramientos que existen, sin repetir y como mucho 5', () => {
    for (const d of ['2026-12-07', '2026-12-09', '2026-12-11']) {
      const recs = cooldownFor(planSession(profile({ trainingStyle: 'hibrido' }), d, [])!.blocks)
      expect(recs.length).toBeGreaterThan(0)
      expect(recs.length).toBeLessThanOrEqual(5)
      expect(new Set(recs).size).toBe(recs.length)
      for (const id of recs) expect(EX[id].pattern).toBe('estiramiento')
    }
  })

  it('catálogo: ids únicos y las versiones amables (alt) existen', () => {
    const ids = EXERCISES.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const e of EXERCISES) if (e.alt) expect(EX[e.alt]).toBeDefined()
  })
})
