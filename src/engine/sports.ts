// ===== Deportes y actividades libres =====
// Catálogo de actividades que no planifica la app (natación, pádel, escalada…).
// Cada una trae su clase de héroe, los atributos que sube y su gasto (MET).
// Para añadir un deporte basta con añadir una línea a SPORTS.
import type { ActivityLog, Profile } from '../types'

export type Stat = 'FUE' | 'VIT' | 'DEF' | 'ESP'

export interface Sport {
  id: string
  name: string
  icon: string
  job: [string, string] // nombre de la clase [masculino, femenino]
  met: [number, number, number] // gasto por intensidad: suave, media, dura (Compendium of Physical Activities, aprox.)
  stats: Partial<Record<Stat, number>> // reparto de lo que sube (suma 1)
}

export const SPORTS: Sport[] = [
  { id: 'natacion', name: 'Natación', icon: '🏊', job: ['Hijo del Mar', 'Hija del Mar'], met: [6, 8, 10], stats: { VIT: 0.6, FUE: 0.2, DEF: 0.2 } },
  { id: 'capoeira', name: 'Capoeira', icon: '🌀', job: ['Danzarín de Combate', 'Danzarina de Combate'], met: [5, 7, 9], stats: { VIT: 0.4, DEF: 0.3, FUE: 0.3 } },
  { id: 'correr', name: 'Correr', icon: '🏃', job: ['Corredor del Viento', 'Corredora del Viento'], met: [7, 9.5, 11.5], stats: { VIT: 0.8, DEF: 0.2 } },
  { id: 'ciclismo', name: 'Ciclismo / spinning', icon: '🚴', job: ['Jinete de Acero', 'Amazona de Acero'], met: [5, 7.5, 10], stats: { VIT: 0.7, FUE: 0.3 } },
  { id: 'caminar', name: 'Caminar / senderismo', icon: '🥾', job: ['Explorador', 'Exploradora'], met: [3, 4.5, 6], stats: { VIT: 0.6, DEF: 0.2, ESP: 0.2 } },
  { id: 'boxeo', name: 'Boxeo', icon: '🥊', job: ['Púgil', 'Púgil'], met: [6, 8, 10], stats: { VIT: 0.5, FUE: 0.4, DEF: 0.1 } },
  { id: 'marciales', name: 'Artes marciales', icon: '⛩️', job: ['Samurái', 'Samurái'], met: [5, 7.5, 10], stats: { DEF: 0.4, FUE: 0.3, VIT: 0.3 } },
  { id: 'yoga', name: 'Yoga', icon: '🧘', job: ['Místico', 'Mística'], met: [2.5, 3.5, 4.5], stats: { DEF: 0.6, ESP: 0.4 } },
  { id: 'pilates', name: 'Pilates', icon: '💠', job: ['Guardián del Núcleo', 'Guardiana del Núcleo'], met: [3, 4, 5], stats: { DEF: 0.7, FUE: 0.3 } },
  { id: 'raqueta', name: 'Pádel / tenis', icon: '🎾', job: ['Duelista', 'Duelista'], met: [5, 6.5, 8], stats: { VIT: 0.6, FUE: 0.3, DEF: 0.1 } },
  { id: 'futbol', name: 'Fútbol', icon: '⚽', job: ['Gladiador del Campo', 'Gladiadora del Campo'], met: [5, 7, 9], stats: { VIT: 0.7, FUE: 0.3 } },
  { id: 'baloncesto', name: 'Baloncesto', icon: '🏀', job: ['Saltanubes', 'Saltanubes'], met: [5, 6.5, 8], stats: { VIT: 0.6, FUE: 0.4 } },
  { id: 'escalada', name: 'Escalada', icon: '🧗', job: ['Trepamuros', 'Trepamuros'], met: [5, 7, 9], stats: { FUE: 0.6, DEF: 0.2, VIT: 0.2 } },
  { id: 'baile', name: 'Baile', icon: '💃', job: ['Bardo', 'Barda'], met: [4, 5.5, 7.5], stats: { VIT: 0.6, DEF: 0.2, ESP: 0.2 } },
  { id: 'wod', name: 'CrossFit / WOD', icon: '🔥', job: ['Berserker', 'Berserker'], met: [6, 8, 10], stats: { FUE: 0.5, VIT: 0.5 } },
  { id: 'remo', name: 'Remo / kayak', icon: '🚣', job: ['Navegante', 'Navegante'], met: [4, 6, 9], stats: { VIT: 0.5, FUE: 0.5 } },
  { id: 'nieve', name: 'Esquí / snow', icon: '⛷️', job: ['Señor de las Cumbres', 'Señora de las Cumbres'], met: [5, 7, 9], stats: { VIT: 0.5, FUE: 0.3, DEF: 0.2 } },
]

export const INTENSITY = [
  { v: 1 as const, label: 'Suave', hint: 'Puedes hablar sin problema' },
  { v: 2 as const, label: 'Media', hint: 'Hablas a frases cortas' },
  { v: 3 as const, label: 'Dura', hint: 'Casi no puedes hablar' },
]
const XP_MULT = [0.7, 1, 1.3]

/** Deportes personalizados ("Otro"): genérico con el nombre que ponga la persona */
function custom(p: Profile, id: string): Sport | undefined {
  const c = p.customSports?.find((x) => x.id === id)
  if (!c) return undefined
  return { id: c.id, name: c.name, icon: c.icon || '🏅', job: [`Maestro de ${c.name}`, `Maestra de ${c.name}`], met: [3.5, 5.5, 7.5], stats: { VIT: 0.5, FUE: 0.25, DEF: 0.25 } }
}

export function sportById(p: Profile, id: string): Sport {
  return SPORTS.find((s) => s.id === id) ?? custom(p, id) ?? { id, name: id, icon: '🏅', job: ['Aventurero Libre', 'Aventurera Libre'], met: [3.5, 5.5, 7.5], stats: { VIT: 0.5, FUE: 0.25, DEF: 0.25 } }
}

/** Deportes que practica la persona: los elegidos más los que tengan registros aunque ya no estén marcados */
export function mySports(p: Profile, logs: ActivityLog[] = []): Sport[] {
  const ids = [...new Set([...(p.sports ?? []), ...logs.map((l) => l.sportId)])]
  return ids.map((id) => sportById(p, id))
}

/** XP de una sesión libre: ~1 XP por minuto a intensidad media (10-120 min) */
export function activityXp(minutes: number, intensity: 1 | 2 | 3) {
  const m = Math.max(10, Math.min(120, minutes))
  return Math.max(15, Math.round(m * XP_MULT[intensity - 1]))
}

/** Calorías extra (por encima del reposo): (MET − 1) × kg × horas */
export function activityKcal(sport: Sport, minutes: number, intensity: 1 | 2 | 3, weightKg: number) {
  return Math.round((sport.met[intensity - 1] - 1) * weightKg * (minutes / 60))
}

/** Parte de esas calorías que se puede volver a comer. Se usa la mitad porque los cálculos de gasto suelen pasarse. */
export const EAT_BACK = 0.5

/** Calorías extra quemadas por día */
export function extraKcalByDay(logs: ActivityLog[]): Record<string, number> {
  const out: Record<string, number> = {}
  for (const l of logs) out[l.date] = (out[l.date] ?? 0) + l.kcal
  return out
}

/** Puntos de atributo que da una sesión libre: 1 punto por cada 30 min a intensidad media */
export function activityStatPoints(p: Profile, l: ActivityLog): Partial<Record<Stat, number>> {
  const pts = (l.minutes / 30) * XP_MULT[l.intensity - 1]
  const s = sportById(p, l.sportId).stats
  return Object.fromEntries(Object.entries(s).map(([k, w]) => [k, pts * (w ?? 0)]))
}
