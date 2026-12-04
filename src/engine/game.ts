import type { ActivityLog, BodyLog, MealLog, MealPlan, Profile, Session, StrengthBlock } from '../types'
import { activityStatPoints, activityXp, EAT_BACK, extraKcalByDay, mySports } from './sports'
import { addDays, mondayOf, today } from './dates'
import { bestE1rm, dayType } from './program'
import type { Targets } from './nutrition'
import { bossFor, encounterFor, CLEAR_DAY_XP, RARITY_XP, BESTIARY_SIZE, type BossFight, type Encounter, type Trophy } from './encounters'

// ===== Sistema RPG: todo sale de datos reales =====

export const XP = {
  fuerza: 100, cardio: 70, pr: 50, comida: 10, dietaDia: 40, pesaje: 15, medidas: 25, jefe: 300,
}

export function xpToReach(level: number) {
  // XP acumulada necesaria para llegar a "level"
  return Math.round(120 * Math.pow(level - 1, 1.6))
}
export const MAX_LEVEL = 99
export function levelFrom(xp: number) {
  let l = 1
  while (l < MAX_LEVEL && xpToReach(l + 1) <= xp) l++
  return l
}

export interface Job { id: string; name: string; desc: string; level: number; xp: number; unlocked: boolean; icon: string }
export interface Achievement { id: string; name: string; desc: string; got: boolean; icon: string }
export interface DayDiet { date: string; protein: number; carbs: number; kcal: number; logged: number; ok: boolean }

export interface GameState {
  xp: number
  level: number
  title: string
  nextXp: number
  prevXp: number
  stats: { FUE: number; VIT: number; DEF: number; ESP: number }
  jobs: Job[]
  achievements: Achievement[]
  boss: BossFight
  encounter: Encounter
  trophies: Trophy[]
  clearedDays: number
  defeatedNames: string[]
  streak: number
  wildcardsUsed: number
  prs: { date: string; exerciseId: string; value: number }[]
  dietDays: Record<string, DayDiet>
}

// [nivel mínimo, masculino, femenino]
export const TITLES: [number, string, string][] = [
  [1, 'Aprendiz', 'Aprendiz'], [6, 'Escudero', 'Escudera'], [11, 'Aventurero', 'Aventurera'], [16, 'Veterano', 'Veterana'],
  [21, 'Caballero', 'Dama caballero'], [26, 'Campeón', 'Campeona'], [31, 'Héroe', 'Heroína'], [36, 'Leyenda', 'Leyenda'],
  [41, 'Mítico', 'Mítica'], [50, 'Paladín de Hierro', 'Paladina de Hierro'], [60, 'Señor de la Forja', 'Señora de la Forja'],
  [70, 'Avatar de las Llamas', 'Avatar de las Llamas'], [80, 'Inmortal', 'Inmortal'], [90, 'Leyenda Viva', 'Leyenda Viva'], [99, 'Forjado', 'Forjada'],
]

// Desbloqueos épicos (a partir del 50). Los marcados como building aún están en construcción.
export const EPIC_UNLOCKS: { level: number; icon: string; name: string; desc: string; building: boolean }[] = [
  { level: 50, icon: '🛡️', name: 'Equipo dorado', desc: 'Variantes doradas de todos los avatares.', building: true },
  { level: 60, icon: '⚔️', name: 'Segunda clase', desc: 'Combina dos clases y sus técnicas en combate.', building: true },
  { level: 70, icon: '🐉', name: 'Montura', desc: 'Una montura que te acompaña en el mapa y en los combates.', building: true },
  { level: 80, icon: '🗺️', name: 'Arco final de la historia', desc: 'Se abre la Torre de Piedra en el modo historia.', building: false },
  { level: 90, icon: '👑', name: 'Jefes legendarios', desc: 'Jefes mensuales con retos de varias semanas.', building: true },
  { level: 99, icon: '⭐', name: 'Renacer', desc: 'Vuelve al nivel 1 con una estrella, conservando avatar, trofeos y bestiario.', building: true },
]
const gx = (p: Profile, m: string, f: string) => (p.sex === 'm' ? f : m)

// extra: calorías quemadas en actividades libres ese día (se puede comer la mitad)
export function dietDays(meals: MealLog[], t: Targets, extra: Record<string, number> = {}): Record<string, DayDiet> {
  const out: Record<string, DayDiet> = {}
  for (const m of meals) {
    const d = (out[m.date] ??= { date: m.date, protein: 0, carbs: 0, kcal: 0, logged: 0, ok: false })
    if (m.status === 'saltado') continue
    if (m.slot !== 'extra') d.logged++ // los extras suman calorías, pero no cuentan como comida registrada
    d.protein += m.protein
    d.carbs += m.netCarbs
    d.kcal += m.kcal
  }
  for (const d of Object.values(out)) d.ok = d.logged >= 2 && d.protein >= t.protein * 0.85 && d.carbs <= t.carbLimit + 5 && d.kcal <= t.kcal * 1.1 + (extra[d.date] ?? 0) * EAT_BACK
  return out
}

export function computeGame(p: Profile, sessions: Session[], body: BodyLog[], meals: MealLog[], plans: MealPlan[], t: Targets, activities: ActivityLog[] = []): GameState {
  const done = sessions.filter((s) => s.status === 'hecha').sort((a, b) => a.date.localeCompare(b.date))
  const strength = done.filter((s) => s.blocks.some((b) => b.kind === 'fuerza'))
  const cardio = done.filter((s) => s.blocks.some((b) => b.kind === 'cardio'))
  const dd = dietDays(meals, t, extraKcalByDay(activities))

  // Récords personales (1RM estimado)
  const best: Record<string, number> = {}
  const first: Record<string, number> = {}
  const prs: GameState['prs'] = []
  for (const s of strength)
    for (const b of s.blocks.filter((x): x is StrengthBlock => x.kind === 'fuerza')) {
      const v = bestE1rm(b)
      if (!v) continue
      if (first[b.exerciseId] === undefined) first[b.exerciseId] = v
      else if (v > best[b.exerciseId] + 0.5) prs.push({ date: s.date, exerciseId: b.exerciseId, value: Math.round(v) })
      best[b.exerciseId] = Math.max(best[b.exerciseId] ?? 0, v)
    }

  const weighins = body.filter((b) => b.weightKg).length
  const measures = body.filter((b) => b.waistCm || b.bodyFatPct).length
  const mealsLogged = meals.filter((m) => m.status !== 'saltado' && m.slot !== 'extra').length
  const dietOk = Object.values(dd).filter((d) => d.ok).length

  let xp =
    strength.length * XP.fuerza + cardio.length * XP.cardio + prs.length * XP.pr + mealsLogged * XP.comida +
    dietOk * XP.dietaDia + weighins * XP.pesaje + measures * XP.medidas + (p.xpBonus ?? 0) +
    activities.reduce((a, l) => a + activityXp(l.minutes, l.intensity), 0)

  // Nivel provisional para escalar el bestiario (evita dependencia circular)
  const lvl0 = levelFrom(xp)
  const now = today()

  // Días limpios (todos los enemigos derrotados)
  let clearedDays = 0
  const defeated = new Set<string>()
  for (let d = p.createdAt ?? p.programStart; d < now; d = addDays(d, 1)) {
    const enc = encounterFor(p, d, sessions, meals, body, plans, lvl0)
    if (enc.cleared) clearedDays++
    enc.enemies.forEach((e) => e.defeated && defeated.add(e.name))
  }
  const encounter = encounterFor(p, now, sessions, meals, body, plans, lvl0)
  if (encounter.cleared) clearedDays++
  encounter.enemies.forEach((e) => e.defeated && defeated.add(e.name))
  xp += clearedDays * CLEAR_DAY_XP

  // Jefes del viernes y trofeos
  const trophies: Trophy[] = []
  for (let w = mondayOf(p.programStart); w <= mondayOf(now); w = addDays(w, 7)) {
    const bf = bossFor(p, w, now, sessions, meals, body, plans, lvl0)
    if (bf.defeated && bf.rarity) {
      trophies.push({ weekStart: w, name: `Trofeo: ${bf.name}`, icon: bf.icon, rarity: bf.rarity, pct: Math.round(bf.pct * 100) })
      xp += RARITY_XP[bf.rarity]
    }
  }
  const boss = bossFor(p, mondayOf(now), now, sessions, meals, body, plans, lvl0)
  const bossesDefeated = trophies.length

  const level = levelFrom(xp)
  const gain = Object.keys(best).reduce((a, k) => a + Math.max(0, best[k] - first[k]), 0)
  const cardioMin = cardio.reduce((a, s) => a + s.blocks.reduce((m, b) => (b.kind === 'cardio' ? m + (b.minutes || 0) : m), 0), 0)
  const painFree = strength.filter((s) => !s.blocks.some((b) => b.kind === 'fuerza' && b.pain)).length
  const mobility = done.reduce((a, s) => a + s.blocks.filter((b) => b.kind === 'movilidad' && b.done).length, 0)
  const cap = (x: number) => Math.min(99, Math.round(x))
  // Puntos de los deportes libres según lo que trabaja cada uno
  const sp = { FUE: 0, VIT: 0, DEF: 0, ESP: 0 }
  for (const l of activities) for (const [k, v] of Object.entries(activityStatPoints(p, l))) sp[k as keyof typeof sp] += v ?? 0
  const stats = {
    FUE: cap(10 + gain / 4 + strength.length * 0.5 + sp.FUE),
    VIT: cap(10 + cardioMin / 30 + cardio.length * 0.3 + sp.VIT),
    DEF: cap(10 + painFree * 0.8 + mobility / 6 + sp.DEF),
    ESP: cap(10 + dietOk * 1.2 + mealsLogged / 12 + sp.ESP),
  }

  const jobs: Job[] = [
    job('guerrero', gx(p, 'Guerrero', 'Guerrera'), 'Fuerza en máquinas y pesos. Tu clase inicial.', '⚔️', strength.length * XP.fuerza, true),
    job('monje', gx(p, 'Monje', 'Monja'), 'Cardio y movilidad. Resistencia y cuerpo que no cruje.', '🥋', cardio.length * XP.cardio, true),
    // Una clase por cada deporte que practica: se desbloquea con su primera sesión
    ...mySports(p, activities).map((sport) => {
      const logs = activities.filter((l) => l.sportId === sport.id)
      const xp = logs.reduce((a, l) => a + activityXp(l.minutes, l.intensity), 0)
      const hours = Math.round(logs.reduce((a, l) => a + l.minutes, 0) / 6) / 10
      const desc = logs.length ? `${sport.name} · ${logs.length} ${logs.length === 1 ? 'sesión' : 'sesiones'} · ${hours} h` : `Se desbloquea con tu primera sesión de ${sport.name.toLowerCase()}.`
      return job(`dep-${sport.id}`, gx(p, sport.job[0], sport.job[1]), desc, sport.icon, xp, logs.length > 0)
    }),
  ]

  const { streak, wildcards } = computeStreak(p, done, dd)
  const firstW = body.filter((b) => b.weightKg).sort((a, b) => a.date.localeCompare(b.date))
  const lost = firstW.length ? Math.max(p.startWeightKg, firstW[0].weightKg!) - firstW[firstW.length - 1].weightKg! : 0

  const achievements: Achievement[] = [
    ach('primer', 'Primer paso', 'Completa tu primera sesión', '👣', done.length >= 1),
    ach('s10', 'Rutina forjada', '10 sesiones completadas', '🛡️', done.length >= 10),
    ach('s50', 'Hierro en las venas', '50 sesiones completadas', '⚒️', done.length >= 50),
    ach('pr1', 'Más fuerte que ayer', 'Tu primer récord personal', '📈', prs.length >= 1),
    ach('pr20', 'Coleccionista de récords', '20 récords personales', '🏆', prs.length >= 20),
    ach('racha7', 'Semana perfecta', 'Racha de 7 días', '🔥', streak >= 7),
    ach('racha30', 'Voluntad de acero', 'Racha de 30 días', '💎', streak >= 30),
    ach('dieta7', 'Disciplina', '7 días cumpliendo la dieta', '🥩', dietOk >= 7),
    ach('kg5', 'Primeros 5', 'Pierde 5 kg', '⚖️', lost >= 5),
    ach('kg10', 'Doble dígito', 'Pierde 10 kg', '🎯', lost >= 10),
    ach('jefe1', 'Matajefes', 'Derrota tu primer jefe del viernes', '👑', bossesDefeated >= 1),
    ach('oro', 'Semana dorada', 'Consigue un trofeo de oro', '🥇', trophies.some((x) => x.rarity === 'oro')),
    ach('bestia20', 'Cazador de bestias', 'Registra 20 criaturas en el bestiario', '📖', defeated.size >= 20),
    ach('bestia63', 'Bestiario completo', 'Registra todas las criaturas', '🐲', defeated.size >= BESTIARY_SIZE),
    ach('limpio', 'Campo limpio', 'Derrota a todos los enemigos de un día', '✨', clearedDays >= 1),
    ach('def20', 'Armadura articular', '20 sesiones de fuerza sin molestias', '🧱', painFree >= 20),
    ach('libre1', 'Más allá del gimnasio', 'Registra tu primera actividad libre', '🏅', activities.length >= 1),
    ach('libre20', 'Atleta completo', '20 actividades libres registradas', '🌍', activities.length >= 20),
    ach('multi3', 'Multiclase', 'Desbloquea 3 clases de deporte distintas', '🎭', new Set(activities.map((l) => l.sportId)).size >= 3),
  ]

  const tt = [...TITLES].reverse().find(([l]) => level >= l)!
  const title = p.sex === 'm' ? tt[2] : tt[1]
  return {
    xp, level, title, nextXp: level >= MAX_LEVEL ? xp : xpToReach(level + 1), prevXp: xpToReach(level), stats, jobs, achievements,
    boss, encounter, trophies: trophies.reverse(), clearedDays, defeatedNames: [...defeated, ...trophies.map((t) => t.name.replace('Trofeo: ', ''))], streak, wildcardsUsed: wildcards, prs: prs.reverse(), dietDays: dd,
  }
}

function job(id: string, name: string, desc: string, icon: string, xp: number, unlocked: boolean): Job {
  return { id, name, desc, icon, xp, unlocked, level: unlocked ? 1 + Math.floor(xp / 400) : 0 }
}
function ach(id: string, name: string, desc: string, icon: string, got: boolean): Achievement {
  return { id, name, desc, icon, got }
}

function computeStreak(p: Profile, done: Session[], dd: Record<string, DayDiet>) {
  // Un día cuenta si: (día de entreno → sesión hecha) y al menos 2 comidas registradas.
  // 1 comodín por semana evita que un mal día rompa la racha.
  const doneDates = new Set(done.map((s) => s.date))
  let streak = 0
  let wildcards = 0
  const usedWeeks = new Set<string>()
  let d = today()
  // Hoy aún no ha terminado: si no está cumplido, empieza a contar desde ayer
  const ok = (x: string) => {
    const train = dayType(p, x).type !== 'descanso'
    return (!train || doneDates.has(x)) && (dd[x]?.logged ?? 0) >= 2
  }
  if (!ok(d)) d = addDays(d, -1)
  for (let i = 0; i < 400; i++) {
    if (ok(d)) streak++
    else {
      const w = mondayOf(d)
      if (usedWeeks.has(w) || streak === 0) break
      usedWeeks.add(w)
      wildcards++
    }
    d = addDays(d, -1)
    if (d < p.programStart) break
  }
  return { streak, wildcards }
}
