import type { ReactNode } from 'react'
import { db } from './db'
import type { MealLog, MealPlan, MealSlot, PlannedMeal, Profile, Session } from './types'
import { planSession } from './engine/program'
import { generatePlan } from './engine/mealplan'
import { mealMacros } from './engine/recipes'
import { addDays, mondayOf } from './engine/dates'
import type { Targets } from './engine/nutrition'

export function Bar({ kind, value, max, label, right }: { kind: 'hp' | 'mp' | 'xp' | 'boss'; value: number; max: number; label?: ReactNode; right?: ReactNode }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0
  return (
    <div>
      {(label || right) && <div className="barlbl"><span>{label}</span><span>{right}</span></div>}
      <div className={`bar ${kind}`}><i style={{ width: `${pct}%` }} /></div>
    </div>
  )
}

export function Win({ title, children, right }: { title?: ReactNode; children: ReactNode; right?: ReactNode }) {
  return (
    <section className="win">
      {(title || right) && <div className="win-head"><h2>{title}</h2>{right}</div>}
      {children}
    </section>
  )
}

// Obtiene la sesión guardada del día o la crea a partir del plan
export async function ensureSession(p: Profile, date: string, sessions: Session[]): Promise<number | null> {
  const existing = sessions.find((s) => s.date === date)
  if (existing?.id) return existing.id
  const s = planSession(p, date, sessions)
  if (!s) return null
  return (await db.sessions.add(s)) as number
}

export async function ensurePlan(p: Profile, t: Targets, plans: MealPlan[], date: string, force = false) {
  const ws = mondayOf(date)
  const ex = plans.find((x) => x.weekStart === ws)
  if (ex && !force) return ex
  // Nada de menús antes del día de inicio: si la semana entera es anterior, no se crea
  const start = p.mealStart ?? p.createdAt ?? p.programStart
  if (addDays(ws, 6) < start) return null
  // Si el menú empieza un día que no es lunes, la semana de inicio solo cubre desde ese día
  const from = start > ws && start <= addDays(ws, 6) ? start : ws
  const plan = generatePlan(p, t, ws, Date.now(), {}, from)
  if (ex?.id) plan.id = ex.id
  await db.plans.put(plan)
  return plan
}

export async function logMeal(date: string, m: PlannedMeal, status: MealLog['status'], custom?: { kcal: number; protein: number; netCarbs: number }) {
  const mac = mealMacros(m)
  const id = `${date}|${m.slot}`
  if (status === 'saltado') return db.meals.put({ id, date, slot: m.slot as MealSlot, status, kcal: 0, protein: 0, netCarbs: 0, fat: 0 })
  const v = custom ?? mac
  await db.meals.put({ id, date, slot: m.slot as MealSlot, status, kcal: v.kcal, protein: v.protein, netCarbs: v.netCarbs, fat: custom ? 0 : mac.fat })
}

export const SLOT_ICON: Record<string, string> = { desayuno: '🌅', comida: '🍲', cena: '🌙', snack: '🥜' }
export const KIND_ICON: Record<string, string> = { fuerza: '⚔️', cardio: '🥋', descanso: '🏕️' }
