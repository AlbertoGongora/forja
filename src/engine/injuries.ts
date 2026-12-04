import type { Joint } from '../types'

// Lesiones habituales en gimnasio. Cada una ajusta el programa:
// - joint: marca la articulación como sensible (RIR +1, variantes amables al principio)
// - avoid: ejercicios que se cambian por su variante amable (o se quitan si no la tienen)
// Es una guía de entrenamiento, no un tratamiento: manda lo que diga tu fisio.

export interface Injury {
  id: string
  zone: string
  name: string
  joint?: Joint
  avoid: string[]
  tip: string
}

export const INJURIES: Injury[] = [
  // Hombro
  { id: 'hombro-general', zone: 'Hombro', name: 'Molestias de hombro (general)', joint: 'hombro', avoid: [], tip: 'Rango sin dolor, agarre neutro y tempo lento.' },
  { id: 'hombro-manguito', zone: 'Hombro', name: 'Pinzamiento / manguito rotador', joint: 'hombro', avoid: ['elev-lat', 'press-incl', 'triceps-overhead'], tip: 'Nada por encima de la cabeza al principio. Prioriza face pull y rotación externa.' },
  { id: 'hombro-inestable', zone: 'Hombro', name: 'Inestabilidad o luxaciones', joint: 'hombro', avoid: ['colgarse', 'pullover-polea', 'triceps-overhead'], tip: 'Evita posiciones extremas con el brazo arriba y atrás. Control escapular primero.' },
  // Codo y muñeca
  { id: 'codo-tenista', zone: 'Codo y muñeca', name: 'Epicondilitis (codo de tenista)', avoid: [], tip: 'Agarres neutros y sin apretar a muerte. Si el agarre molesta, usa straps en tracciones.' },
  { id: 'codo-golfista', zone: 'Codo y muñeca', name: 'Epitrocleítis (codo de golfista)', avoid: ['curl-polea', 'curl-martillo'], tip: 'Fuera los curls los primeros ciclos. Tracciones con agarre neutro.' },
  { id: 'muneca', zone: 'Codo y muñeca', name: 'Dolor de muñeca al apoyar', avoid: ['flexiones-incl'], tip: 'Mejor máquinas con agarre que apoyos en el suelo. Muñeca alineada con el antebrazo.' },
  // Espalda
  { id: 'espalda-general', zone: 'Espalda', name: 'Molestias de espalda (general)', joint: 'espalda', avoid: [], tip: 'Pecho apoyado en los remos y core antes que cargas grandes.' },
  { id: 'lumbalgia', zone: 'Espalda', name: 'Lumbalgia recurrente', joint: 'espalda', avoid: ['remo-polea', 'rdl-mancuernas', 'remo-ergometro'], tip: 'Core antiextensión (dead bug, bird dog) todos los días de fuerza.' },
  { id: 'hernia-lumbar', zone: 'Espalda', name: 'Hernia o protrusión lumbar', joint: 'espalda', avoid: ['remo-polea', 'hip-thrust', 'prensa', 'rdl-mancuernas', 'hack-maquina', 'remo-ergometro'], tip: 'Nada que redondee la lumbar con carga. Prensa solo con pies altos y recorrido corto.' },
  { id: 'cervical', zone: 'Espalda', name: 'Cervicalgia', avoid: ['colgarse'], tip: 'Cuello neutro: mirada al frente, sin adelantar la cabeza al tirar.' },
  // Cadera
  { id: 'cadera-pinzamiento', zone: 'Cadera', name: 'Pinzamiento de cadera', avoid: ['90-90', 'prensa-alta'], tip: 'Evita flexión profunda de cadera. Para antes de que la cadera "se cierre".' },
  // Rodilla
  { id: 'rodilla-general', zone: 'Rodilla', name: 'Molestias de rodilla (general)', joint: 'rodilla', avoid: [], tip: 'Isométricos antes de pierna y recorrido sin dolor.' },
  { id: 'rodilla-rotuliana', zone: 'Rodilla', name: 'Dolor rotuliano / condromalacia', joint: 'rodilla', avoid: ['ext-cuad', 'escaladora'], tip: 'Extensiones solo en isométrico al principio. Glúteo medio fuerte (abductores).' },
  { id: 'rodilla-tendinitis', zone: 'Rodilla', name: 'Tendinitis rotuliana', joint: 'rodilla', avoid: [], tip: 'Isométricos analgésicos y tempo lento (HSR): justo lo que hace tu programa.' },
  { id: 'menisco', zone: 'Rodilla', name: 'Lesión de menisco', joint: 'rodilla', avoid: ['90-90', 'hack-maquina'], tip: 'Sin giros con la rodilla doblada ni flexiones profundas con carga.' },
  { id: 'lca', zone: 'Rodilla', name: 'Ligamento cruzado (operado o no)', joint: 'rodilla', avoid: ['ext-cuad'], tip: 'Cadena cerrada (prensa) antes que abierta. Sigue las fases de tu fisio si estás en rehabilitación.' },
  // Tobillo y pie
  { id: 'tobillo-esguinces', zone: 'Tobillo y pie', name: 'Esguinces de tobillo de repetición', avoid: ['cinta-incl'], tip: 'Añade equilibrio a una pierna entre series (30 s por lado).' },
  { id: 'aquiles', zone: 'Tobillo y pie', name: 'Tendinitis de Aquiles', avoid: ['cinta-incl'], tip: 'Gemelo con tempo lento (3-0-3): es parte del tratamiento, sin rebotes.' },
  { id: 'fascitis', zone: 'Tobillo y pie', name: 'Fascitis plantar', avoid: ['cinta-incl'], tip: 'Mejor bici o elíptica. Gemelo y sóleo lentos.' },
]

export const INJ = Object.fromEntries(INJURIES.map((i) => [i.id, i])) as Record<string, Injury>
export const ZONES = [...new Set(INJURIES.map((i) => i.zone))]

export function injuryEffects(ids: string[] = []) {
  const list = ids.map((id) => INJ[id]).filter(Boolean)
  return {
    joints: [...new Set(list.map((i) => i.joint).filter((j): j is Joint => !!j))],
    avoid: [...new Set(list.flatMap((i) => i.avoid))],
    list,
  }
}

// Perfiles antiguos: los 3 botones de articulación pasan a lesiones "generales"
export function legacyInjuries(joints: Joint[] = []) {
  return joints.map((j) => `${j}-general`).filter((id) => INJ[id])
}
