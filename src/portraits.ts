// Retratos ilustrados para los diálogos de la historia (public/portraits/*.webp)
import type { Ctx, Line } from './engine/story-kit'

const NPC: Record<string, string> = {
  'Maese Brann': 'brann',
  Ilse: 'ilse',
  Kaia: 'kaia',
  Tor: 'tor',
  Velkan: 'velkan',
  'El Heraldo': 'heraldo',
}

const CLASSES = ['guerrero', 'maga', 'monje', 'arquera', 'caballero', 'picaro']

/** Retrato del héroe según clase del avatar y sexo (h = hombre, m = mujer) */
export function heroPortrait(avatar: string, sex: 'h' | 'm'): string {
  const cls = CLASSES.find((c) => avatar.startsWith(`av-${c}-`)) ?? 'guerrero'
  return `portraits/${cls}-${sex}.webp`
}

/** Ruta del retrato para una línea de diálogo, o null si no tiene (narrador) */
export function portraitFor(line: Line, ctx: Ctx): string | null {
  if (!line.who) return null
  const npc = NPC[line.who]
  if (npc) return `portraits/${npc}.webp`
  if (line.who === ctx.name) return heroPortrait(ctx.avatar, ctx.g('h', 'm') as 'h' | 'm')
  return null
}
