import type { Profile } from '../types'
import type { GameState } from './game'

// Técnicas del golpe final contra el jefe del viernes, según tu clase.
// El daño sale de tus estadísticas reales: entrenar fuerza potencia los golpes físicos,
// cumplir la dieta (ESP) potencia la magia, el cardio (VIT) la resistencia y la movilidad (DEF) la defensa.

export type Stat = 'FUE' | 'VIT' | 'DEF' | 'ESP'
export type Fx = 'slash' | 'fire' | 'ice' | 'bolt' | 'punch' | 'arrow' | 'holy' | 'smoke'
export interface Technique { id: string; name: string; stat: Stat; fx: Fx; line: string }

export const CLASS_NAMES: Record<string, [string, string]> = {
  guerrero: ['Guerrero', 'Guerrera'], maga: ['Mago', 'Maga'], monje: ['Monje', 'Monja'],
  arquera: ['Arquero', 'Arquera'], caballero: ['Caballero', 'Dama caballero'], picaro: ['Pícaro', 'Pícara'],
}

export const TECHNIQUES: Record<string, Technique[]> = {
  guerrero: [
    { id: 'tajo', name: 'Tajo cruzado', stat: 'FUE', fx: 'slash', line: 'Dos cortes en aspa que parten el aire.' },
    { id: 'grito', name: 'Grito de guerra', stat: 'VIT', fx: 'bolt', line: 'Tu voz hace temblar el suelo y el enemigo retrocede.' },
    { id: 'rompe', name: 'Rompecorazas', stat: 'DEF', fx: 'slash', line: 'Un golpe seco directo a la armadura.' },
  ],
  maga: [
    { id: 'fuego', name: 'Bola de fuego', stat: 'ESP', fx: 'fire', line: 'Una esfera de llamas estalla contra el enemigo.' },
    { id: 'hielo', name: 'Ventisca', stat: 'ESP', fx: 'ice', line: 'El aire se congela y lo envuelve en escarcha.' },
    { id: 'rayo', name: 'Rayo', stat: 'VIT', fx: 'bolt', line: 'El cielo se abre y cae un relámpago.' },
  ],
  monje: [
    { id: 'chi', name: 'Puño de chi', stat: 'FUE', fx: 'punch', line: 'Concentras todo tu aliento en un solo puño.' },
    { id: 'patada', name: 'Patada giratoria', stat: 'VIT', fx: 'punch', line: 'Giras sobre ti y golpeas con el talón.' },
    { id: 'aura', name: 'Aura interior', stat: 'ESP', fx: 'holy', line: 'Una luz serena brota de tu centro.' },
  ],
  arquera: [
    { id: 'lluvia', name: 'Lluvia de flechas', stat: 'VIT', fx: 'arrow', line: 'Cien flechas oscurecen el cielo.' },
    { id: 'certero', name: 'Disparo certero', stat: 'FUE', fx: 'arrow', line: 'Una sola flecha, justo en el punto débil.' },
    { id: 'viento', name: 'Flecha de viento', stat: 'ESP', fx: 'ice', line: 'La flecha silba envuelta en un remolino.' },
  ],
  caballero: [
    { id: 'sagrado', name: 'Golpe sagrado', stat: 'ESP', fx: 'holy', line: 'Tu espada brilla con luz blanca.' },
    { id: 'escudo', name: 'Embestida de escudo', stat: 'DEF', fx: 'punch', line: 'Cargas con el escudo por delante.' },
    { id: 'juicio', name: 'Juicio final', stat: 'FUE', fx: 'slash', line: 'Un tajo vertical desde lo alto.' },
  ],
  picaro: [
    { id: 'punal', name: 'Puñalada trapera', stat: 'FUE', fx: 'slash', line: 'Desapareces y reapareces a su espalda.' },
    { id: 'humo', name: 'Bomba de humo', stat: 'DEF', fx: 'smoke', line: 'Una nube gris y tres golpes que no ve venir.' },
    { id: 'robo', name: 'Robo vital', stat: 'VIT', fx: 'bolt', line: 'Le arrebatas la energía en un parpadeo.' },
  ],
}

export const classOf = (p: Profile) => (p.avatar ?? 'av-guerrero-h1').split('-')[1] ?? 'guerrero'
export const className = (p: Profile) => (CLASS_NAMES[classOf(p)] ?? CLASS_NAMES.guerrero)[p.sex === 'm' ? 1 : 0]

export function damage(t: Technique, g: GameState, seed: number) {
  const st = g.stats[t.stat]
  const base = st * 42 + g.level * 18 + 150
  const roll = 0.9 + ((seed * 9301 + 49297) % 233280) / 233280 * 0.25
  return Math.min(9999, Math.round(base * roll))
}

// Etiqueta legible: qué estadística potencia cada técnica
export const STAT_LABEL: Record<Stat, string> = { FUE: 'fuerza', VIT: 'vitalidad', DEF: 'defensa', ESP: 'espíritu' }
