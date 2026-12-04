import type { ActivityLog, BodyLog, MealLog, MealPlan, Profile, Session, StrengthBlock } from '../types'
import { extraKcalByDay, sportById } from './sports'
import { addDays, dayLong, mondayOf } from './dates'
import { dayType, bestE1rm } from './program'
import { weightTrend, type Targets } from './nutrition'
import { dietDays } from './game'
import { bossFor } from './encounters'
import { EX } from './exercises'

// ===== Informe semanal: qué ha ido bien, dónde fallaste y qué mejorar =====

export interface WeekReport {
  weekStart: string
  rank: 'S' | 'A' | 'B' | 'C' | 'D'
  score: number // 0-100
  hasData: boolean
  training: { planned: number; done: number; missed: string[]; feeling: number | null; volume: number }
  diet: { days: number; ok: number; logged: number; lowProtein: number; highCarb: number; overKcal: number; avgProtein: number; avgCarbs: number }
  weight: { start?: number; end?: number; delta?: number; weighins: number; pctPerWeek?: number }
  pains: { joint: string; exercise: string; count: number }[]
  adjusts: { dolor: number; costaba: number; sobraba: number }
  prs: { exercise: string; value: number }[]
  boss: { name: string; pct: number; defeated: boolean; rarity: string | null }
  activities: { count: number; minutes: number; kcal: number; names: string[] }
  wins: string[]
  fails: string[]
  tips: string[]
}

export function weekReport(
  p: Profile, weekStart: string, sessions: Session[], meals: MealLog[], body: BodyLog[], plans: MealPlan[], t: Targets, level: number, todayIso: string, activities: ActivityLog[] = [],
): WeekReport {
  const days = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(weekStart, i))
  const start = p.createdAt ?? p.programStart
  const active = days.filter((d) => d >= start && d <= todayIso)
  const done = sessions.filter((s) => s.status === 'hecha')

  // --- Entreno ---
  const planned = active.filter((d) => dayType(p, d).type !== 'descanso')
  const doneWeek = done.filter((s) => days.includes(s.date))
  const missed = planned.filter((d) => !doneWeek.some((s) => s.date === d) && d < todayIso)
  const feelings = doneWeek.map((s) => s.feeling).filter((x): x is number => !!x)
  const feeling = feelings.length ? Math.round((feelings.reduce((a, b) => a + b, 0) / feelings.length) * 10) / 10 : null
  const volume = Math.round(doneWeek.reduce((v, s) => v + s.blocks.reduce((a, b) => (b.kind === 'fuerza' ? a + b.sets.filter((x) => x.done).reduce((q, x) => q + x.reps * x.weight, 0) : a), 0), 0))

  // --- Molestias y ajustes ---
  const painMap: Record<string, number> = {}
  const adjusts = { dolor: 0, costaba: 0, sobraba: 0 }
  for (const s of doneWeek)
    for (const b of s.blocks.filter((x): x is StrengthBlock => x.kind === 'fuerza')) {
      if (b.pain) painMap[`${b.pain}|${b.exerciseId}`] = (painMap[`${b.pain}|${b.exerciseId}`] ?? 0) + 1
      if (b.adjust) adjusts[b.adjust]++
    }
  const pains = Object.entries(painMap).map(([k, count]) => ({ joint: k.split('|')[0], exercise: EX[k.split('|')[1]]?.name ?? k, count })).sort((a, b) => b.count - a.count)

  // --- Récords de la semana ---
  const best: Record<string, number> = {}
  const prs: WeekReport['prs'] = []
  for (const s of done.sort((a, b) => a.date.localeCompare(b.date)))
    for (const b of s.blocks.filter((x): x is StrengthBlock => x.kind === 'fuerza')) {
      const v = bestE1rm(b)
      if (!v) continue
      if (best[b.exerciseId] !== undefined && v > best[b.exerciseId] + 0.5 && days.includes(s.date)) prs.push({ exercise: EX[b.exerciseId]?.name ?? b.exerciseId, value: Math.round(v) })
      best[b.exerciseId] = Math.max(best[b.exerciseId] ?? 0, v)
    }

  // --- Dieta ---
  const dd = dietDays(meals, t, extraKcalByDay(activities))
  const dw = active.map((d) => dd[d]).filter(Boolean)
  const diet = {
    days: active.length,
    ok: dw.filter((d) => d.ok).length,
    logged: dw.filter((d) => d.logged >= 2).length,
    lowProtein: dw.filter((d) => d.logged >= 2 && d.protein < t.protein * 0.85).length,
    highCarb: dw.filter((d) => d.carbs > t.carbLimit + 5).length,
    overKcal: dw.filter((d) => d.kcal > t.kcal * 1.1).length,
    avgProtein: dw.length ? Math.round(dw.reduce((a, d) => a + d.protein, 0) / dw.length) : 0,
    avgCarbs: dw.length ? Math.round(dw.reduce((a, d) => a + d.carbs, 0) / dw.length) : 0,
  }

  // --- Peso (tendencia) ---
  const trend = weightTrend(body)
  const inWeek = trend.filter((x) => days.includes(x.date))
  const before = [...trend].reverse().find((x) => x.date < weekStart)
  const startW = before?.trend ?? inWeek[0]?.trend
  const endW = inWeek.at(-1)?.trend
  const delta = startW !== undefined && endW !== undefined ? Math.round((endW - startW) * 10) / 10 : undefined
  const weight = { start: startW, end: endW, delta, weighins: body.filter((b) => days.includes(b.date) && b.weightKg).length, pctPerWeek: delta !== undefined && startW ? Math.round((delta / startW) * 1000) / 10 : undefined }

  // --- Jefe ---
  const bf = bossFor(p, weekStart, todayIso, sessions, meals, body, plans, level)
  const boss = { name: bf.name, pct: Math.round(bf.pct * 100), defeated: bf.defeated, rarity: bf.rarity }

  // --- Deportes libres ---
  const aw = activities.filter((l) => days.includes(l.date))
  const act = { count: aw.length, minutes: aw.reduce((a, l) => a + l.minutes, 0), kcal: aw.reduce((a, l) => a + l.kcal, 0), names: [...new Set(aw.map((l) => sportById(p, l.sportId).name.toLowerCase()))] }

  // --- Nota global ---
  const trainPct = planned.length ? doneWeek.filter((s) => planned.includes(s.date)).length / planned.length : 1
  const dietPct = active.length ? diet.ok / active.length : 0
  const logPct = active.length ? diet.logged / active.length : 0
  const weighPct = Math.min(1, weight.weighins / 3)
  const score = Math.round(trainPct * 45 + dietPct * 30 + logPct * 15 + weighPct * 10)
  const rank = score >= 90 ? 'S' : score >= 75 ? 'A' : score >= 60 ? 'B' : score >= 40 ? 'C' : 'D'

  // --- Lectura: bien, fallos, mejoras ---
  const wins: string[] = []
  const fails: string[] = []
  const tips: string[] = []

  if (planned.length && trainPct === 1) wins.push(`Asistencia perfecta: ${doneWeek.length}/${planned.length} sesiones.`)
  else if (trainPct >= 0.6) wins.push(`Entrenaste ${doneWeek.length} de ${planned.length} días.`)
  if (prs.length) wins.push(`${prs.length} récord${prs.length > 1 ? 's' : ''}: ${prs.slice(0, 3).map((x) => x.exercise).join(', ')}.`)
  if (diet.ok >= 5) wins.push(`${diet.ok} días cumpliendo la dieta.`)
  if (weight.delta !== undefined && p.goal === 'perder' && weight.delta < 0) wins.push(`Tendencia de peso: ${weight.delta} kg.`)
  if (boss.defeated) wins.push(`Derrotaste a ${boss.name} (${boss.pct} %).`)
  if (!pains.length && doneWeek.length) wins.push('Ninguna molestia articular registrada.')
  if (act.count) wins.push(`Extra fuera del plan: ${act.count} ${act.count > 1 ? 'sesiones' : 'sesión'} de ${act.names.join(', ')} (${act.minutes} min, ~${act.kcal} kcal).`)

  if (missed.length) {
    fails.push(`Faltaste ${missed.length} ${missed.length > 1 ? 'días' : 'día'}: ${missed.map(dayLong).join(', ')}.`)
    if (missed.length >= 2) tips.push(`Si el horario no da, pasa a ${Math.max(3, p.trainingDays.length - missed.length)} días en ⚙️ Ajustes: mejor 3 sesiones seguras que 5 a medias.`)
    else tips.push(`El ${dayLong(missed[0])} se te cruzó. Mira si ese día tiene un patrón (turno, cansancio) y muévelo.`)
  }
  if (diet.logged < active.length - 1 && active.length >= 3) {
    fails.push(`Solo registraste comidas ${diet.logged} de ${active.length} días.`)
    tips.push('Marca ✔ justo al terminar de comer. Sin registro, la app no puede ajustar tus calorías.')
  }
  if (diet.lowProtein >= 2) {
    fails.push(`Proteína corta ${diet.lowProtein} días (media ${diet.avgProtein} g de ${t.protein} g).`)
    tips.push('Añade el snack de atún o de skyr, o sube la ración de la comida principal. La proteína protege el músculo en déficit.')
  }
  if (diet.highCarb >= 2 && p.dietMode === 'keto') {
    fails.push(`Te pasaste de carbohidratos ${diet.highCarb} días (media ${diet.avgCarbs} g).`)
    tips.push('Revisa salsas, tomate y frutos rojos. Usa 🔁 para cambiar ingredientes por otros con menos HC.')
  }
  if (diet.overKcal >= 2) {
    fails.push(`${diet.overKcal} días por encima de las calorías.`)
    tips.push('Los frutos secos y los aceites suman rápido: mide el aceite con cuchara, no a chorro.')
  }
  if (weight.weighins < 3) {
    fails.push(`Solo ${weight.weighins} pesaje${weight.weighins === 1 ? '' : 's'}.`)
    tips.push('Pésate al menos 3-4 mañanas por semana, en ayunas: la tendencia necesita datos para no engañar.')
  }
  if (weight.pctPerWeek !== undefined && p.goal === 'perder') {
    if (weight.pctPerWeek < -1.2) { fails.push(`Bajas muy rápido (${weight.pctPerWeek} %/semana).`); tips.push('Más del 1 % por semana arriesga músculo y energía. La app subirá un poco las calorías.') }
    else if (weight.pctPerWeek > 0.2 && weight.weighins >= 3) { fails.push('La tendencia de peso no baja esta semana.'); tips.push('Una semana no es nada (agua, sal, ciclo de glucógeno). Si se repite 2 semanas, la app bajará 100 kcal.') }
  }
  if (pains.length) {
    const top = pains[0]
    fails.push(`Molestias: ${pains.map((x) => `${x.joint} en ${x.exercise.toLowerCase()} (${x.count})`).join('; ')}.`)
    if (top.count >= 2) tips.push(`${top.exercise} te ha molestado ${top.count} veces: la app ya usa la variante amable. Si sigue, vétalo en Ajustes y coméntalo con un fisio.`)
    else tips.push('Una molestia puntual no es alarma. Respeta el rango sin dolor y el tempo lento.')
  }
  if (adjusts.costaba >= 3) tips.push(`Bajaste peso ${adjusts.costaba} veces porque costaba: revisa sueño y comida antes de entrenar. La fatiga se acumula.`)
  if (adjusts.sobraba >= 3) tips.push(`Te sobró peso ${adjusts.sobraba} veces: vas mejor de lo previsto. La app subirá las cargas.`)
  if (feeling !== null && feeling <= 2.5) { fails.push(`Sensación media baja (${feeling}/5).`); tips.push('Si arrastras cansancio, prioriza dormir 7 h y no subas cargas esta semana.') }
  if (!fails.length && doneWeek.length) tips.push('Semana redonda. Mantén exactamente lo mismo: la constancia es la que forja.')

  const hasData = doneWeek.length > 0 || dw.length > 0 || weight.weighins > 0 || act.count > 0
  return {
    weekStart, rank, score, hasData,
    training: { planned: planned.length, done: doneWeek.length, missed, feeling, volume },
    diet, weight, pains, adjusts, prs, boss, activities: act, wins, fails, tips,
  }
}

export const lastWeekStart = (todayIso: string) => addDays(mondayOf(todayIso), -7)
