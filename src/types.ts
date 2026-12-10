// ===== Modelo de datos =====
// La clave de la escalabilidad: una sesión es una lista de bloques,
// y cada bloque pertenece a un "tipo de actividad" con sus propias métricas.

export type Joint = 'hombro' | 'rodilla' | 'espalda'
export type DietMode = 'keto' | 'lowcarb' | 'normal'
export type Sex = 'h' | 'm'

export interface Profile {
  id: 'me'
  name: string
  sex: Sex
  birthDate: string // YYYY-MM-DD
  heightCm: number
  startWeightKg: number
  activity: number // multiplicador TDEE (1.2 – 1.725)
  dietMode: DietMode
  goal: 'perder' | 'mantener' | 'ganar'
  trainingDays: number[] // 0=domingo … 6=sábado
  programStart: string // lunes de la semana 1
  trainingStyle?: 'gimnasio' | 'hibrido' | 'cross' // gimnasio = programa de fuerza tal cual; híbrido = + metcon corto 1-2 días/semana
  mealStart?: string // primer día del menú; si no es lunes, el primer menú cubre solo lo que queda de semana
  experience?: 'nuevo' | 'reinicio' | 'activo' // salta fases iniciales si ya entrena
  weekOffset?: number // semanas de programa que se saltan
  sensitiveJoints: Joint[] // (heredado) ahora se deriva de injuries
  injuries?: string[] // ids de engine/injuries.ts
  bannedExercises: string[]
  diners: number // comensales para la lista de la compra
  batchCooking: boolean
  dislikedFoods: string[]
  xpBonus?: number
  createdAt?: string // día en que empezó a usar la app
  avatar?: string
  household?: Member[]
  menuMode?: 'solo' | 'familia'
  rewardText?: string // premio real al derrotar al jefe del viernes
  cookStyles?: ('clasica' | 'internacional' | 'exotica')[] // estilos de cocina para comidas y cenas
  cookLevel?: 1 | 2 | 3 // 1 sencillo, 2 me defiendo, 3 me encanta cocinar
  favRecipes?: string[] // ⭐ platos favoritos: salen más en el menú
  bannedRecipes?: string[] // platos que no quiere que vuelvan a salir en el menú
  sports?: string[] // deportes que practica (ids de engine/sports.ts o personalizados)
  customSports?: { id: string; name: string; icon: string }[] // deportes añadidos con "Otro"
}

// --- Actividades (extensible) ---
export type ActivityKind = 'fuerza' | 'cardio' | 'movilidad' // los demás deportes van como ActivityLog (engine/sports.ts)

export interface SetLog {
  reps: number
  weight: number // kg (0 = peso corporal)
  rpe?: number
  done: boolean
}

export interface StrengthBlock {
  kind: 'fuerza'
  exerciseId: string
  targetSets: number
  repMin: number
  repMax: number
  targetRpe: number
  suggestedWeight: number | null
  restSec: number
  tempo?: string // bajada-pausa-subida(-pausa) en segundos
  rir?: string // repeticiones en recámara
  method?: string
  sets: SetLog[]
  pain?: Joint | null
  adjust?: 'dolor' | 'costaba' | 'sobraba' | null // por qué cambiaste el peso
  note?: string
}

export interface CardioBlock {
  kind: 'cardio'
  exerciseId: string
  targetMin: number
  targetHr: number
  minutes: number
  distanceKm?: number
  avgHr?: number
  done: boolean
}

export interface MobilityBlock {
  kind: 'movilidad'
  exerciseId: string
  targetSets: number
  targetReps: string // "10/lado", "30 s"
  done: boolean
}

export interface MetconBlock {
  kind: 'metcon'
  exerciseId: 'metcon'
  format: 'AMRAP' | 'EMOM'
  minutes: number
  items: { exerciseId: string; reps: string }[]
  result?: string // rondas + reps (AMRAP) o minutos completados (EMOM)
  done: boolean
}

export type Block = StrengthBlock | CardioBlock | MobilityBlock | MetconBlock

export interface Session {
  id?: number
  date: string // YYYY-MM-DD
  title: string
  week: number
  phase: string
  blocks: Block[]
  status: 'planificada' | 'hecha' | 'saltada'
  durationMin?: number
  startedAt?: number // marca de tiempo al abrir la sesión
  feeling?: number // 1-5
}

// Sesión libre de un deporte que no planifica la app (pádel, natación…)
export interface ActivityLog {
  id?: number
  date: string
  sportId: string
  minutes: number
  intensity: 1 | 2 | 3 // suave, media, dura
  kcal: number // calorías extra estimadas al registrarla
  note?: string
}

export interface BodyLog {
  date: string // clave
  weightKg?: number
  waistCm?: number
  bodyFatPct?: number
  chestCm?: number
  armCm?: number
  thighCm?: number
  note?: string
}

export type MealSlot = 'desayuno' | 'comida' | 'cena' | 'snack'

export interface PlannedMeal {
  slot: MealSlot
  recipeId: string
  factor: number // multiplicador de la ración base
  batchLabel?: string // "Lote A (lun-mié)"
  cookToday?: boolean
  batchDays?: number // días que cubre el lote (si falta, se deduce de la etiqueta)
  subs?: Record<string, [string, number]> // ingrediente original → [sustituto, gramos por ración]; gramos 0 = quitado
  extras?: [string, number][] // alimentos añadidos a mano: [alimento, gramos por ración base]
  side?: [string, number] // guarnición de hidratos para ti si no haces keto: [alimento, gramos]
  fatTrim?: number // fracción de grasa añadida (aceite, mantequilla, nata) que se quita en low-carb/normal
}

export interface DayMenu {
  date: string
  meals: PlannedMeal[]
  pinned?: boolean // 📌 fijado: no se toca al rehacer la semana
}

export interface MealPlan {
  id?: number
  weekStart: string
  kcalTarget: number
  days: DayMenu[]
}

export interface MealLog {
  id?: string // date|slot  ·  extras: date|extra|marca de tiempo
  date: string
  slot: MealSlot | 'extra'
  name?: string // solo extras: "Monster Zero / Ultra"
  extraId?: string // id del catálogo de extras (para "recientes")
  units?: number // cantidad en unidades del extra
  status: 'comido' | 'cambiado' | 'saltado'
  kcal: number
  protein: number
  netCarbs: number
  fat: number
}

export interface Macros {
  kcal: number
  protein: number
  fat: number
  netCarbs: number
}

export type SportLevel = 'ninguno' | 'ocasional' | 'regular' | 'competicion'
export interface Member {
  id: string
  name: string
  relation: string
  birthDate: string
  sex: Sex
  weightKg: number
  heightCm: number
  sport: SportLevel
  sportCat?: string
  diet: DietMode // menores de 18: siempre 'normal'
  dislikes?: string[] // lo que no come esta persona (solo afecta a su ración)
  avatar?: string
}
