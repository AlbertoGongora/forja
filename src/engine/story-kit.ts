// Tipos y utilidades del modo historia
export interface Ctx {
  name: string
  avatar: string
  g: (m: string, f: string) => string // género
  cls: string // nombre de clase
  level: number
  stats: { FUE: number; VIT: number; DEF: number; ESP: number }
  sessions: number
  weeks: number
  best?: { exercise: string; kg: number }
  lostKg: number
  streak: number
  dietOk: number
  injuries: string[] // zonas: "hombro", "rodilla"…
  trophies: number
  lastBoss?: string
  flags: Record<string, boolean>
}

export interface Line { who?: string; sprite?: string; text: string }
export interface Choice { label: string; next: string; set?: string; cond?: (c: Ctx) => boolean }
export interface Scene { lines: (c: Ctx) => Line[]; choices?: Choice[]; next?: string; end?: boolean }
export interface Chapter {
  id: string
  num: string
  title: string
  unlock: (c: Ctx) => boolean
  requirement: string
  xp: number
  start: string
  scenes: Record<string, Scene>
  memory?: string
  minLevel?: number // para el campamento: nivel que hay que alcanzar
}

// Personajes
export const BRANN = { who: 'Maese Brann', sprite: 'av-guerrero-h6-h' }
export const ILSE = { who: 'Ilse', sprite: 'av-maga-h3-m' }
export const HERALDO = { who: 'El Heraldo', sprite: 'Liche del Estancamiento' }
export const KAIA = { who: 'Kaia', sprite: 'av-arquera-h2-m' }
export const TOR = { who: 'Tor', sprite: 'av-monje-h6-h' }
export const VELKAN = { who: 'Velkan', sprite: 'av-maga-h5-h' }
export const N = (text: string): Line => ({ text })
export const S = (who: { who: string; sprite: string }, text: string): Line => ({ ...who, text })
export const YO = (c: Ctx, text: string): Line => ({ who: c.name, sprite: c.avatar, text })

export const flame = (v: number) => (v >= 40 ? 'arde con fuerza' : v >= 25 ? 'arde firme' : v >= 15 ? 'empieza a prender' : 'apenas humea')

