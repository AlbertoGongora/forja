import type { ActivityLog, BodyLog, DietMode, Macros, MealLog, Profile } from '../types'
import { addDays, ageFrom, daysBetween, mondayOf, today } from './dates'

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
  source: 'mifflin' | 'katch' | 'real' // de dónde sale el gasto
  explain: string[] // líneas para la ficha de Objetivo diario
  bodyFat?: number // % de grasa usado (media de las últimas mediciones)
  leanKg?: number
  realTdee?: number // gasto calculado con tus datos (si hay suficientes)
  weekAdj?: number // kcal/día que se restan esta semana por el exceso de la anterior
  baseKcal: number // objetivo antes del reajuste semanal
}

// Día "completo": al menos 3 comidas principales registradas (comidas, cambiadas o saltadas).
// Los extras suman calorías pero no cuentan como comida.
function intakeByDay(meals: MealLog[]) {
  const out: Record<string, { kcal: number; mains: number }> = {}
  for (const m of meals) {
    const d = (out[m.date] ??= { kcal: 0, mains: 0 })
    if (m.slot !== 'extra') d.mains++
    if (m.status !== 'saltado') d.kcal += m.kcal
  }
  return out
}
const COMPLETE = 3

/** % de grasa reciente: media de las últimas 3 mediciones de los últimos 45 días */
function recentBodyFat(logs: BodyLog[], todayIso: string) {
  const bf = logs.filter((l) => l.bodyFatPct && daysBetween(l.date, todayIso) <= 45).sort((a, b) => a.date.localeCompare(b.date)).slice(-3)
  if (!bf.length) return undefined
  return Math.round((bf.reduce((a, l) => a + l.bodyFatPct!, 0) / bf.length) * 10) / 10
}

export function targets(p: Profile, logs: BodyLog[], meals: MealLog[] = [], todayIso = today(), activities: ActivityLog[] = []): Targets {
  const w = currentWeight(p, logs)
  const explain: string[] = []

  // 1) Metabolismo basal: con % de grasa (Katch-McArdle) o sin él (Mifflin-St Jeor)
  const bodyFat = recentBodyFat(logs, todayIso)
  const leanKg = bodyFat ? Math.round(w * (1 - bodyFat / 100) * 10) / 10 : undefined
  const b = leanKg ? Math.round(370 + 21.6 * leanKg) : bmr(p, w)
  const formulaTdee = Math.round(b * p.activity)
  let source: Targets['source'] = leanKg ? 'katch' : 'mifflin'
  let tdee = formulaTdee
  if (leanKg) explain.push(`Metabolismo con tu % de grasa (${bodyFat} %, ${leanKg} kg de masa magra): fórmula de Katch-McArdle.`)
  else explain.push('Metabolismo estimado con peso, altura, edad y sexo (Mifflin-St Jeor). Si registras tu % de grasa en Progreso, se afina.')

  // 2) Gasto real con tus datos: comida registrada + cambio de peso (mín. 14 días completos)
  //    Se ignoran las 2 primeras semanas: al empezar se pierde mucha agua y falsea el cálculo.
  const intake = intakeByDay(meals)
  const startOk = addDays(p.createdAt ?? p.programStart, 14)
  const end = addDays(todayIso, -1)
  const from = [addDays(end, -27), startOk].sort().at(-1)!
  const days = Object.entries(intake).filter(([d, v]) => d >= from && d <= end && v.mains >= COMPLETE)
  const trend = weightTrend(logs).filter((x) => x.date >= from && x.date <= end)
  const weighins = logs.filter((l) => l.weightKg && l.date >= from && l.date <= end).length
  let realTdee: number | undefined
  if (days.length >= 14 && trend.length >= 2 && weighins >= 6 && daysBetween(trend[0].date, trend.at(-1)!.date) >= 14) {
    const avgIn = days.reduce((a, [, v]) => a + v.kcal, 0) / days.length
    const span = daysBetween(trend[0].date, trend.at(-1)!.date)
    const est = Math.round(avgIn - ((trend.at(-1)!.trend - trend[0].trend) * 7700) / span)
    if (Math.abs(est / formulaTdee - 1) <= 0.3) {
      realTdee = est
      tdee = Math.round(est * 0.8 + formulaTdee * 0.2) // casi todo dato real, un poco de fórmula para estabilizar
      source = 'real'
      explain.unshift(`Gasto calculado con tus datos reales (${days.length} días registrados): ~${est} kcal/día.`)
    } else explain.push('Tus registros dan un gasto poco creíble (¿comidas sin marcar?): se mantiene la fórmula.')
  } else if (meals.length) explain.push(`Para calcular tu gasto real hacen falta 14 días con 3 comidas registradas y 6 pesajes (llevas ${days.length} días).`)

  // 3) Objetivo según la meta
  let kcal = tdee
  if (p.goal === 'perder') kcal = Math.max(Math.round(tdee * 0.78), b) // ~-22 %, nunca por debajo del metabolismo basal
  if (p.goal === 'ganar') kcal = Math.round(tdee * 1.08)

  // Sin datos reales: ajuste simple por la tendencia de peso de 14 días
  let note = source === 'real' ? 'Objetivo ajustado a tu gasto real.' : 'Objetivo calculado con tu peso de tendencia.'
  const t = weightTrend(logs)
  if (source !== 'real' && p.goal === 'perder' && t.length >= 10) {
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
  const baseKcal = kcal

  // 4) Balance de la semana pasada: si te pasaste, se reparte suave (máx. 200 kcal/día) en esta semana.
  //    Nunca por debajo del metabolismo basal. Solo cuenta si registraste al menos 4 días completos.
  let weekAdj: number | undefined
  const ws = mondayOf(todayIso)
  const prevDays = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(ws, i - 7)).filter((d) => intake[d] && intake[d].mains >= COMPLETE && d >= (p.createdAt ?? p.programStart))
  if (prevDays.length >= 4) {
    const allow = (d: string) => baseKcal + activities.filter((l) => l.date === d).reduce((a, l) => a + l.kcal, 0) * 0.5
    const excess = prevDays.reduce((a, d) => a + intake[d].kcal - allow(d), 0)
    if (excess > 350) {
      weekAdj = Math.min(200, Math.round(excess / 7 / 10) * 10)
      const room = Math.max(0, kcal - b)
      weekAdj = Math.min(weekAdj, room)
      if (weekAdj > 0) { kcal -= weekAdj; explain.push(`Semana pasada: +${Math.round(excess)} kcal sobre el objetivo. Esta semana: −${weekAdj} kcal/día (${baseKcal} → ${kcal}).`) }
      else weekAdj = undefined
    } else if (prevDays.length) explain.push(`Semana pasada: ${excess > 0 ? `+${Math.round(excess)}` : Math.round(excess)} kcal respecto al objetivo. Sin reajuste.`)
  }

  // 5) Proteína: por masa magra si se conoce (2,2 g/kg); si no, por un peso de referencia (IMC 25 + 10 kg) a 2 g/kg
  const refWeight = Math.min(w, 25 * (p.heightCm / 100) ** 2 + 10)
  const protein = leanKg ? Math.round(leanKg * 2.2) : Math.round(refWeight * 2.0)
  const carbLimit = carbsFor(p.dietMode, kcal)
  const fat = Math.max(40, Math.round((kcal - protein * 4 - carbLimit * 4) / 9))
  return { kcal, protein, fat, netCarbs: carbLimit, carbLimit, bmr: b, tdee, note, source, explain, bodyFat, leanKg, realTdee, weekAdj, baseKcal }
}

function carbsFor(mode: DietMode, kcal: number) {
  if (mode === 'keto') return 30
  if (mode === 'lowcarb') return 90
  return Math.round((kcal * 0.4) / 4)
}
