import type { BodyLog, MealLog, MealPlan, Profile, Session } from '../types'
import { addDays, daysBetween, mondayOf } from './dates'
import { dayType, isBlockDone, planSession } from './program'
import { EX } from './exercises'

// ===== Encuentros diarios: cada tarea es un enemigo =====

export interface Enemy {
  id: string
  name: string
  icon: string
  task: string
  defeated: boolean
  kind: 'entreno' | 'comida' | 'pesaje' | 'movilidad'
}

export interface Encounter {
  date: string
  enemies: Enemy[]
  cleared: boolean
  defeated: number
}

// Bestiario: criaturas de la mitología y el folclore de todo el mundo (dominio público),
// con diseños pixel art propios. 4 rangos que se desbloquean con tu nivel.
const BESTIARY: Record<number, string[]> = {
  1: ['Limo Perezoso', 'Limo Gelatinoso', 'Rata del Sofá', 'Murciélago Nocturno', 'Diablillo del Antojo', 'Seta Somnolienta',
      'Caracol Lento', 'Fuego Fatuo', 'Mandrágora Gritona', 'Kobold Ladrón', 'Gremlin del Picoteo', 'Cangrejo Ermitaño',
      'Ojo Vigía', 'Duende Travieso', 'Escarabajo Pelotero'],
  2: ['Goblin Saqueanevera', 'Lobo de la Desgana', 'Esqueleto Crujiente', 'Arpía del Snack', 'Gusano de Azúcar', 'Araña de la Excusa',
      'Zombi del Lunes', 'Cocatriz', 'Basilisco', 'Licántropo', 'Gnomo Gruñón', 'Ent Joven', 'Kappa', 'Tengu', 'Sílfide Burlona'],
  3: ['Orco del Atracón', 'Gárgola Rígida', 'Mímico de la Despensa', 'Ogro Sedentario', 'Escorpión del Cansancio', 'Serpiente del Mañana',
      'Minotauro', 'Cíclope', 'Troll de Cueva', 'Momia Pesada', 'Lamia', 'Mantícora', 'Ent Anciano', 'Oni Rojo', 'Cangrejo Gigante'],
  4: ['Elemental de la Pereza', 'Caballero Oxidado', 'Quimera del Estancamiento', 'Golem de Grasa', 'Kraken del Sofá', 'Vampiro del Sueño',
      'Oni Azul', 'Yeti', 'Wendigo', 'Salamandra', 'Wyvern', 'Grifo', 'Efrit Ígneo', 'Banshee', 'Ojo Abismal', 'Naga', 'Fénix Oscuro', 'Elemental de Fuego'],
}

export const WEEK_BOSSES = [
  { name: 'Rey Gólem de la Pereza', icon: '🗿' },
  { name: 'Hidra del Azúcar', icon: '🐉' },
  { name: 'Liche del Estancamiento', icon: '☠️' },
  { name: 'Behemot del Cansancio', icon: '🦣' },
  { name: 'Espectro de la Excusa', icon: '👻' },
  { name: 'Dragón del Atracón', icon: '🐲' },
  { name: 'Titán del Sofá', icon: '🗻' },
  { name: 'Leviatán del Mañana', icon: '🌊' },
  { name: 'Tiamat del Exceso', icon: '🐉' },
  { name: 'Minotauro del Laberinto', icon: '🐂' },
  { name: 'Kraken Abisal', icon: '🐙' },
  { name: 'Grifo de la Tormenta', icon: '🦅' },
]

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return Math.abs(h)
}

// Tu rango actual + algún enemigo del rango anterior, para que haya variedad
function monster(date: string, slot: string, tier: number): [string, string] {
  const t = Math.min(4, Math.max(1, tier))
  const h = hash(date + slot)
  const pool = t > 1 && h % 4 === 0 ? BESTIARY[t - 1] : BESTIARY[t]
  return [pool[Math.floor(h / 4) % pool.length], '👾']
}

export const BESTIARY_SIZE = Object.values(BESTIARY).flat().length
export const BESTIARY_TIERS = BESTIARY

export function encounterFor(
  p: Profile, date: string, sessions: Session[], meals: MealLog[], body: BodyLog[], plans: MealPlan[], level: number,
): Encounter {
  const tier = 1 + Math.floor((level - 1) / 5)
  const enemies: Enemy[] = []
  const saved = sessions.find((s) => s.date === date)
  const sess = saved ?? (dayType(p, date).type !== 'descanso' ? planSession(p, date, sessions) : null)
  const sessionDone = saved?.status === 'hecha'

  if (sess) {
    let mobDone = 0, mobTotal = 0
    sess.blocks.forEach((b, i) => {
      if (b.kind === 'movilidad') { mobTotal++; if (sessionDone && b.done) mobDone++; return }
      const [n, ic] = monster(date, 'b' + i, tier)
      enemies.push({ id: `b${i}`, name: n, icon: ic, task: EX[b.exerciseId]?.name ?? b.exerciseId, defeated: sessionDone && isBlockDone(b), kind: 'entreno' })
    })
    if (mobTotal) {
      const [n, ic] = monster(date, 'mob', tier)
      enemies.push({ id: 'mob', name: n, icon: ic, task: 'Bloque de movilidad', defeated: sessionDone && mobDone >= Math.ceil(mobTotal * 0.6), kind: 'movilidad' })
    }
  }

  const menu = plans.find((x) => x.weekStart === mondayOf(date))?.days.find((d) => d.date === date)
  for (const m of menu?.meals ?? []) {
    const [n, ic] = monster(date, 'm' + m.slot, tier)
    const log = meals.find((x) => x.id === `${date}|${m.slot}`)
    enemies.push({ id: `m-${m.slot}`, name: n, icon: ic, task: `Registrar ${m.slot}`, defeated: !!log && log.status !== 'saltado', kind: 'comida' })
  }

  const [wn, wi] = monster(date, 'peso', tier)
  enemies.push({ id: 'peso', name: wn, icon: wi, task: 'Pesarte en ayunas', defeated: !!body.find((b) => b.date === date)?.weightKg, kind: 'pesaje' })

  const defeated = enemies.filter((e) => e.defeated).length
  return { date, enemies, defeated, cleared: enemies.length > 0 && defeated === enemies.length }
}

// ===== Jefe del viernes =====
export type Rarity = 'bronce' | 'plata' | 'oro'
export interface Trophy { weekStart: string; name: string; icon: string; rarity: Rarity; pct: number }

export interface BossFight {
  weekStart: string
  name: string
  icon: string
  maxHp: number
  dmg: number
  pct: number
  defeated: boolean
  isFriday: boolean
  closed: boolean
  rarity: Rarity | null
  days: Encounter[]
}

export function bossFor(
  p: Profile, weekStart: string, todayIso: string, sessions: Session[], meals: MealLog[], body: BodyLog[], plans: MealPlan[], level: number,
): BossFight {
  const b = WEEK_BOSSES[Math.floor(daysBetween('2026-01-05', weekStart) / 7) % WEEK_BOSSES.length]
  // Los días anteriores a empezar a usar la app no cuentan
  const start = p.createdAt ?? p.programStart
  const days = [0, 1, 2, 3, 4].map((i) => addDays(weekStart, i)).filter((d) => d >= start).map((d) => encounterFor(p, d, sessions, meals, body, plans, level))
  const maxHp = days.reduce((a, d) => a + d.enemies.length, 0) * 10
  const dmg = days.reduce((a, d) => a + d.defeated, 0) * 10
  const pct = maxHp ? dmg / maxHp : 0
  const friday = addDays(weekStart, 4)
  const closed = todayIso > friday
  const rarity: Rarity | null = pct >= 0.999 ? 'oro' : pct >= 0.9 ? 'plata' : pct >= 0.8 ? 'bronce' : null
  return {
    weekStart, name: b.name, icon: b.icon, maxHp, dmg, pct, isFriday: todayIso === friday, closed,
    defeated: rarity !== null && (closed || todayIso === friday),
    rarity, days,
  }
}

export const RARITY_XP: Record<Rarity, number> = { bronce: 300, plata: 400, oro: 500 }
export const RARITY_ICON: Record<Rarity, string> = { bronce: '🥉', plata: '🥈', oro: '🥇' }
export const CLEAR_DAY_XP = 50
export const ENEMY_XP = 0 // la XP de cada tarea ya se cuenta en su fuente; el encuentro suma el bonus de día limpio
