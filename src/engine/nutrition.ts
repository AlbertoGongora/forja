import type { BodyLog, DietMode, Macros, Profile } from '../types'
import { ageFrom, daysBetween } from './dates'

export function bmr(p: Profile, weight: number) {
  const age = ageFrom(p.birthDate)
  return Math.round(10 * weight + 6.25 * p.heightCm - 5 * age + (p.sex === 'h' ? 5 : -161))
}

// Media móvil de 7 días: el peso diario engaña, la tendencia no.
export function weightTrend(logs: BodyLog[]) {
  const w = logs.filter((l) => l.weightKg).sort((a, b) => a.date.localeCompare(b.date))
  return w.map((l) => {
    const win = w.filter((x) => daysBetween(x.date, l.date) >= 0 && daysBetween(x.date, l.date) < 7)
    const avg = win.reduce((s, x) => s + (x.weightKg ?? 0), 0) / win.length
    return { date: l.date, weight: l.weightKg!, trend: Math.round(avg * 10) / 10 }
  })
}

export function currentWeight(p: Profile, logs: BodyLog[]) {
  const t = weightTrend(logs)
  return t.length ? t[t.length - 1].trend : p.startWeightKg
}

export interface Targets extends Macros {
  bmr: number
  tdee: number
  note: string
  carbLimit: number
}

export function targets(p: Profile, logs: BodyLog[]): Targets {
  const w = currentWeight(p, logs)
  const b = bmr(p, w)
  const tdee = Math.round(b * p.activity)
  let kcal = tdee
  if (p.goal === 'perder') kcal = Math.max(Math.round(tdee * 0.78), b) // ~-22 %, nunca por debajo del metabolismo basal
  if (p.goal === 'ganar') kcal = Math.round(tdee * 1.08)

  // Ajuste automático: si la tendencia de 14 días va demasiado rápida o no se mueve
  const t = weightTrend(logs)
  let note = 'Objetivo calculado con tu peso de tendencia.'
  if (p.goal === 'perder' && t.length >= 10) {
    const last = t[t.length - 1]
    const prev = [...t].reverse().find((x) => daysBetween(x.date, last.date) >= 14)
    if (prev) {
      const perWeek = ((prev.trend - last.trend) / daysBetween(prev.date, last.date)) * 7
      const pct = perWeek / last.trend
      if (pct > 0.01) { kcal += 150; note = `Bajas ${perWeek.toFixed(1)} kg/sem: muy rápido, subo 150 kcal para proteger músculo.` }
      else if (perWeek < 0.15) { kcal -= 100; note = 'Peso estancado 2 semanas: bajo 100 kcal.' }
      else note = `Bajando ${perWeek.toFixed(1)} kg/semana: ritmo ideal.`
    }
  }

  // Proteína por altura-peso objetivo aproximado (IMC 25) para personas con mucho peso
  const refWeight = Math.min(w, 25 * (p.heightCm / 100) ** 2 + 10)
  const protein = Math.round(refWeight * 2.0)
  const carbLimit = carbsFor(p.dietMode, kcal)
  const fat = Math.max(40, Math.round((kcal - protein * 4 - carbLimit * 4) / 9))
  return { kcal, protein, fat, netCarbs: carbLimit, carbLimit, bmr: b, tdee, note }
}

function carbsFor(mode: DietMode, kcal: number) {
  if (mode === 'keto') return 30
  if (mode === 'lowcarb') return 90
  return Math.round((kcal * 0.4) / 4)
}
