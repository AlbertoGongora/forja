import type { Block, CardioBlock, Joint, MetconBlock, MobilityBlock, Profile, Session, StrengthBlock } from '../types'
import { addDays, ageFrom, daysBetween, mondayOf, parse } from './dates'
import { EX } from './exercises'
import { injuryEffects, legacyInjuries } from './injuries'

// Articulaciones sensibles y ejercicios vetados efectivos (manuales + por lesiones)
export function effective(p: Profile) {
  const eff = injuryEffects(p.injuries ?? legacyInjuries(p.sensitiveJoints))
  return { joints: eff.joints, banned: [...new Set([...p.bannedExercises, ...eff.avoid])], injuries: eff.list }
}

// ===== Fases: empezar MUY suave y acelerar con datos =====
export interface Phase {
  name: string
  desc: string
  sets: number
  repMin: number
  repMax: number
  rpe: number
  rir: string
  tempo: string
  method: string
  maxExercises: number
  deload: boolean
  restSec: number
}

export function weekNumber(p: Profile, date: string) {
  return Math.max(1, Math.floor(daysBetween(p.programStart, date) / 7) + 1 + (p.weekOffset ?? 0))
}

// Métodos aplicados (ver Grimorio):
// - RPE basado en RIR (Zourdos/Helms): el esfuerzo se mide por repeticiones en recámara.
// - Tempo lento tipo Heavy Slow Resistance para tendones y articulaciones.
// - Doble progresión: primero reps hasta el tope del rango, luego peso.
// - Frecuencia 2-3 veces por grupo muscular a la semana (full body 3 días).
// - A partir de la semana 9, periodización ondulante diaria (DUP): cada día un estímulo distinto.
export function phaseFor(week: number, dayIndex = 0): Phase {
  if (week <= 2) return { name: 'Despertar I', desc: 'Aprender recorridos y despertar articulaciones. Deja 4-5 reps en recámara: esto NO es esfuerzo real.', sets: 2, repMin: 12, repMax: 15, rpe: 5, rir: '4-5', tempo: '3-1-2', method: 'Técnica + tempo lento', maxExercises: 4, deload: false, restSec: 90 }
  if (week <= 4) return { name: 'Despertar II', desc: 'Tendones y articulaciones se adaptan más lento que el músculo. Te sobrará energía: es a propósito.', sets: 2, repMin: 12, repMax: 15, rpe: 6, rir: '4', tempo: '3-1-2', method: 'Tempo lento (HSR suave)', maxExercises: 5, deload: false, restSec: 90 }
  if (week <= 8) return { name: 'Cimientos', desc: 'Sube el volumen hacia ~10 series semanales por grupo muscular. Aún lejos del fallo.', sets: 3, repMin: 10, repMax: 12, rpe: 7, rir: '3', tempo: '3-0-2', method: 'Doble progresión', maxExercises: 6, deload: false, restSec: 120 }
  const inCycle = (week - 9) % 4
  if (inCycle === 3) return { name: 'Descarga', desc: 'Semana de consolidación: menos series y algo menos de peso. Aquí se asimila lo entrenado.', sets: 2, repMin: 8, repMax: 12, rpe: 6, rir: '4', tempo: '3-0-2', method: 'Descarga', maxExercises: 6, deload: true, restSec: 90 }
  const push = inCycle === 2 ? 1 : 0 // la 3.ª semana del ciclo aprieta un poco más
  const dup = [
    { name: 'Forja · Fuerza', desc: 'Día pesado: menos reps, más carga y descansos largos.', repMin: 6, repMax: 8, rpe: 7.5 + push, rir: push ? '1-2' : '2-3', tempo: '2-1-1', method: 'DUP · día pesado', restSec: 150 },
    { name: 'Forja · Hipertrofia', desc: 'Día de volumen: rango medio y cerca del fallo con técnica perfecta.', repMin: 8, repMax: 12, rpe: 8 + push, rir: push ? '1' : '2', tempo: '3-0-1', method: 'DUP · día de volumen', restSec: 120 },
    { name: 'Forja · Tendón', desc: 'Día HSR: tempo lento 3-0-3 y reps altas. Bueno para articulaciones y tendones.', repMin: 12, repMax: 15, rpe: 7.5 + push, rir: '2-3', tempo: '3-0-3', method: 'DUP · Heavy Slow Resistance', restSec: 90 },
  ][dayIndex % 3]
  return { ...dup, sets: 3, maxExercises: 6, deload: false }
}

// ===== Plantillas de días de fuerza (full body) =====
const TEMPLATES: { title: string; list: string[] }[] = [
  { title: 'Fuerza A · Empuje + Pierna', list: ['prensa', 'jalon-neutro', 'press-pecho', 'femoral-sent', 'face-pull', 'dead-bug', 'triceps-polea'] },
  { title: 'Fuerza B · Cadera + Espalda', list: ['hip-thrust', 'remo-maquina', 'press-incl', 'ext-cuad', 'pallof', 'curl-polea', 'abductor'] },
  { title: 'Fuerza C · Equilibrio', list: ['prensa-alta', 'jalon-neutro', 'remo-maquina', 'rot-externa', 'bird-dog', 'elev-lat', 'gemelo'] },
]
// Variantes: en la fase Forja (semana 9+) se alternan cada ciclo de 4 semanas
// para dar un estímulo nuevo sin perder el progreso del ejercicio original.
const VARIANT: Record<string, string> = {
  prensa: 'hack-maquina', 'jalon-neutro': 'jalon-unilateral', 'press-pecho': 'press-mancuernas-neutro', 'femoral-sent': 'femoral-tumbado',
  'remo-maquina': 'remo-mancuerna', 'hip-thrust': 'rdl-mancuernas', 'face-pull': 'pajaros-maquina', 'curl-polea': 'curl-martillo',
  'triceps-polea': 'triceps-overhead', pallof: 'plancha-lateral',
}
const variantWeek = (week: number) => week >= 9 && Math.floor((week - 9) / 4) % 2 === 1
const CARDIO_ROT = ['bici', 'eliptica', 'remo-ergometro', 'escaladora']

const MOBILITY = ['gato-camello', 'rot-toracica', 'wall-slides', '90-90', 'flexor-cadera', 'colgarse']

// Reparto de días: fuerza y cardio alternos, fuerza nunca en días seguidos si hay 5 días
export function dayType(p: Profile, date: string): { type: 'fuerza' | 'cardio' | 'descanso'; index: number } {
  const dow = parse(date).getDay()
  const days = [...p.trainingDays].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
  const pos = days.indexOf(dow)
  if (pos === -1) return { type: 'descanso', index: -1 }
  const n = days.length
  const strengthPos = n >= 5 ? [0, 2, 4] : n === 4 ? [0, 1, 3] : days.map((_, i) => i)
  const si = strengthPos.indexOf(pos)
  return si >= 0 ? { type: 'fuerza', index: si } : { type: 'cardio', index: pos }
}

// ===== Progresión inteligente =====
function history(sessions: Session[], exId: string, before: string) {
  return sessions
    .filter((s) => s.status === 'hecha' && s.date < before)
    .sort((a, b) => b.date.localeCompare(a.date))
    .flatMap((s) => s.blocks.filter((b): b is StrengthBlock => b.kind === 'fuerza' && b.exerciseId === exId).map((b) => ({ s, b })))
}

const roundTo = (x: number, inc: number) => (inc ? Math.round(x / inc) * inc : x)

export function painCount(sessions: Session[], exId: string, before: string) {
  return history(sessions, exId, before).slice(0, 3).filter((h) => h.b.pain).length
}

export interface Suggestion { weight: number | null; reason: string }

export function suggestWeight(sessions: Session[], exId: string, date: string, ph: Phase): Suggestion {
  const ex = EX[exId]
  const h = history(sessions, exId, date)
  if (ex.increment === 0) return { weight: 0, reason: ex.tempo?.startsWith('iso') ? 'Isométrico: progresa en segundos.' : 'Peso corporal: progresa en reps o en dificultad.' }
  if (!h.length) return { weight: null, reason: 'Primera vez: elige un peso con el que podrías hacer 4-5 reps más. La app aprende de ahí.' }
  const last = h[0].b
  const done = last.sets.filter((s) => s.done && s.reps > 0)
  const w = Math.max(...done.map((s) => s.weight), 0)
  if (!done.length) return { weight: last.suggestedWeight, reason: 'Última vez sin datos: repetimos.' }
  if (ex.increment === 0) return { weight: w, reason: 'Peso corporal: progresa en reps o tiempo.' }
  if (last.pain) return { weight: roundTo(w * 0.8, ex.increment), reason: `Molestia de ${last.pain} la última vez: bajamos un 20 %.` }
  if (last.adjust === 'dolor') return { weight: w, reason: 'La última vez bajaste por dolor: mantenemos ese peso hasta que vaya fino.' }
  if (last.adjust === 'costaba') return { weight: w, reason: 'Te costó la última vez: repetimos peso y buscamos mejor técnica.' }
  if (last.adjust === 'sobraba' && !ph.deload) return { weight: w + ex.increment, reason: `Te sobraba: +${ex.increment} kg.` }
  if (ph.deload) return { weight: roundTo(w * 0.9, ex.increment), reason: 'Semana de descarga: -10 %.' }
  const allTop = done.length >= last.targetSets && done.every((s) => s.reps >= last.repMax)
  const avgRpe = done.reduce((a, s) => a + (s.rpe ?? last.targetRpe), 0) / done.length
  if (allTop && avgRpe <= ph.rpe + 0.5) return { weight: w + ex.increment, reason: `Completaste ${last.repMax} reps en todas: +${ex.increment} kg.` }
  const missed = done.some((s) => s.reps < last.repMin)
  if (missed && h[1]?.b.sets.some((s) => s.done && s.reps < h[1].b.repMin))
    return { weight: roundTo(w - ex.increment, ex.increment), reason: 'Dos sesiones sin llegar al mínimo: bajamos un escalón.' }
  return { weight: w, reason: 'Mismo peso: busca sumar reps hasta el tope del rango.' }
}

function pickExercise(id: string, p: Profile, sessions: Session[], date: string, week: number): { id: string; swapped?: string } | null {
  const fx = effective(p)
  let cur = id
  const seen = new Set<string>()
  while (!seen.has(cur)) {
    seen.add(cur)
    const ex = EX[cur]
    const banned = fx.banned.includes(cur)
    const hurts = painCount(sessions, cur, date) >= 2
    // Las 2 primeras semanas, si la articulación es sensible, empieza por la variante amable
    const early = week <= 2 && ex.stress.some((j) => fx.joints.includes(j)) && !!ex.alt
    if ((banned || hurts || early) && ex.alt) cur = ex.alt
    else if (banned) return null // vetado y sin variante: se quita de la sesión
    else break
  }
  if (fx.banned.includes(cur)) return null
  return cur === id ? { id } : { id: cur, swapped: id }
}

// ===== Vuelta a la calma: estiramientos según lo trabajado =====
const COOL: Record<string, string[]> = {
  rodilla: ['est-cuadriceps', 'est-gluteo'], cadera: ['est-isquios', 'est-gluteo', 'est-aductores'],
  'traccion-v': ['est-dorsal', 'est-lumbar'], 'traccion-h': ['est-dorsal', 'est-hombro'],
  'empuje-h': ['est-pecho', 'est-triceps'], 'empuje-v': ['est-hombro', 'est-triceps'],
  'hombro-sano': ['est-hombro'], core: ['est-lumbar'], cardio: ['est-gemelo', 'est-cuadriceps'], metcon: ['est-cuadriceps', 'est-gemelo'],
}
const COOL_ID: Record<string, string[]> = { gemelo: ['est-gemelo'], 'triceps-polea': ['est-triceps'], 'triceps-overhead': ['est-triceps'], abductor: ['est-gluteo'], 'elev-lat': ['est-hombro'] }

/** Hasta 5 estiramientos recomendados para los bloques de la sesión (los más repetidos primero) */
export function cooldownFor(blocks: Block[]): string[] {
  return cooldownDetail(blocks).map((x) => x.id)
}

/** Igual que cooldownFor, pero con los ejercicios de la sesión que justifican cada estiramiento */
export function cooldownDetail(blocks: Block[]): { id: string; from: string[] }[] {
  const score: Record<string, number> = {}
  const from: Record<string, Set<string>> = {}
  const add = (id: string, pts: number, src: string) => { score[id] = (score[id] ?? 0) + pts; (from[id] ??= new Set()).add(src) }
  for (const b of blocks) {
    if (b.kind === 'movilidad') continue
    if (b.kind === 'metcon') { for (const it of b.items) for (const id of COOL[EX[it.exerciseId].pattern] ?? []) add(id, 0.5, it.exerciseId); for (const id of COOL.metcon) add(id, 1, 'metcon'); continue }
    for (const id of COOL_ID[b.exerciseId] ?? COOL[EX[b.exerciseId].pattern] ?? []) add(id, 1, b.exerciseId)
  }
  const have = new Set(blocks.map((b) => b.exerciseId))
  return Object.entries(score).filter(([id]) => !have.has(id)).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => ({ id, from: [...from[id]] }))
}

// ===== Modo híbrido: metcon corto al final de algunos días de fuerza =====
// Grupos de ejercicios; cada metcon coge uno de pierna/cadera, uno de tren superior y uno de «motor».
const MET_POOLS: [string, string][][] = [
  [['goblet', '12'], ['kb-swing', '12'], ['box-step-up', '10/pierna'], ['wall-ball', '10'], ['thruster', '8'], ['zancada', '8/pierna']],
  [['flexiones-incl', '10'], ['remo-mancuerna', '10/brazo'], ['press-mancuernas-hombro', '8'], ['push-press', '8']],
  [['assault-bike', '10 cal'], ['remo-ergometro', '10 cal'], ['burpee', '6'], ['double-unders', '30'], ['bici', '10 cal']],
]

/** Elige un ejercicio seguro del grupo: sin vetados y sin cargar articulaciones sensibles (usa su versión amable si la tiene) */
function safeMove(p: Profile, pool: [string, string][], seed: number): [string, string] | null {
  const fx = effective(p)
  const ok = (id: string) => !!EX[id] && !fx.banned.includes(id) && !EX[id].stress.some((j) => fx.joints.includes(j))
  const safe: [string, string][] = []
  for (const [id, reps] of pool) {
    const pick = ok(id) ? id : EX[id].alt && ok(EX[id].alt!) ? EX[id].alt! : null
    if (pick && !safe.some(([x]) => x === pick)) safe.push([pick, reps])
  }
  return safe.length ? safe[seed % safe.length] : null
}

function metconFor(p: Profile, date: string, week: number): MetconBlock | null {
  const seed = Math.floor(parse(date).getTime() / 86400000)
  const items = MET_POOLS.map((pool, i) => safeMove(p, pool, seed + i * 3)).filter((x): x is [string, string] => !!x)
  if (items.length < 2) return null
  const amrap = seed % 2 === 0
  const minutes = week <= 4 ? 8 : week <= 8 ? 10 : 12
  return { kind: 'metcon', exerciseId: 'metcon', format: amrap ? 'AMRAP' : 'EMOM', minutes, items: items.map(([exerciseId, reps]) => ({ exerciseId, reps })), done: false }
}

/** Bloque para un ejercicio que añades a mano a una sesión: solo vive en esa sesión, pero cuenta en tu progreso */
export function extraBlock(p: Profile, exId: string, sessions: Session[], date: string): Block {
  const ex = EX[exId]
  if (ex.kind === 'cardio') return { kind: 'cardio', exerciseId: exId, targetMin: 15, targetHr: 180 - ageFrom(p.birthDate), minutes: 0, done: false }
  if (ex.kind === 'movilidad') return ex.pattern === 'estiramiento'
    ? { kind: 'movilidad', exerciseId: exId, targetSets: 1, targetReps: exId === 'est-lumbar' || exId === 'est-aductores' ? '45 s' : '30 s/lado', done: false }
    : { kind: 'movilidad', exerciseId: exId, targetSets: 2, targetReps: '30 s/lado', done: false }
  const ph = phaseFor(weekNumber(p, date))
  const iso = !!ex.tempo?.startsWith('iso')
  const sug = suggestWeight(sessions, exId, date, ph)
  return {
    kind: 'fuerza', exerciseId: exId, targetSets: ph.sets,
    repMin: iso ? 30 : ph.repMin, repMax: iso ? 45 : ph.repMax,
    targetRpe: ph.rpe, suggestedWeight: sug.weight, restSec: ph.restSec,
    tempo: iso || ex.tempo === 'explosivo' ? ex.tempo : ph.tempo, rir: ph.rir, method: ph.method,
    sets: Array.from({ length: ph.sets }, () => ({ reps: 0, weight: sug.weight ?? 0, done: false })),
    note: ['Añadido a mano', sug.reason].filter(Boolean).join(' · '),
  }
}

export function planSession(p: Profile, date: string, sessions: Session[]): Session | null {
  if (p.createdAt && date < p.createdAt) return null // antes de empezar no hay entreno
  const dt0 = dayType(p, date)
  if (dt0.type === 'descanso') return null
  // En la semana de inicio, el primer día de fuerza que queda usa la plantilla 1 (no cuenta lo anterior al inicio)
  const start = p.createdAt ?? p.programStart
  let idx = dt0.index
  if (dt0.type === 'fuerza' && start > mondayOf(date) && mondayOf(date) === mondayOf(start)) {
    let before = 0
    for (let d = mondayOf(date); d < start; d = addDays(d, 1)) if (dayType(p, d).type === 'fuerza') before++
    idx = Math.max(0, dt0.index - before)
  }
  const dt = { type: dt0.type, index: idx }
  const week = weekNumber(p, date)
  const ph = phaseFor(week, dt.type === 'fuerza' ? dt.index : 0)
  const blocks: Block[] = []
  let title: string

  if (dt.type === 'fuerza') {
    const tpl = TEMPLATES[dt.index % TEMPLATES.length]
    title = week >= 9 && !ph.deload ? `${tpl.title} · ${ph.name.replace('Forja · ', '')}` : tpl.title
    // Calentamiento: general + (si la rodilla es sensible) isométrico analgésico + series de aproximación
    blocks.push({ kind: 'movilidad', exerciseId: 'calent-cardio', targetSets: 1, targetReps: '5-8 min', done: false })
    const hasKnee = tpl.list.slice(0, ph.maxExercises).some((id) => EX[id].stress.includes('rodilla') || EX[id].pattern === 'rodilla')
    if (hasKnee && effective(p).joints.includes('rodilla')) blocks.push({ kind: 'movilidad', exerciseId: 'spanish-squat', targetSets: 4, targetReps: '30-45 s · 2 min desc.', done: false })
    blocks.push({ kind: 'movilidad', exerciseId: 'aprox', targetSets: 2, targetReps: '50 % × 10 · 75 % × 5', done: false })
    let count = 0
    const used = new Set<string>()
    for (const base of tpl.list) {
      const raw = variantWeek(week) && VARIANT[base] ? VARIANT[base] : base
      if (count >= ph.maxExercises) break
      const pick = pickExercise(raw, p, sessions, date, week)
      if (!pick || used.has(pick.id)) continue
      used.add(pick.id)
      count++
      const ex = EX[pick.id]
      const sensitive = ex.stress.some((j: Joint) => effective(p).joints.includes(j))
      const sug = suggestWeight(sessions, pick.id, date, ph)
      const sets = ex.pattern === 'core' || ex.pattern === 'hombro-sano' ? 2 : ph.sets
      const b: StrengthBlock = {
        kind: 'fuerza', exerciseId: pick.id, targetSets: sets,
        repMin: ex.tempo?.startsWith('iso') ? 30 : ph.repMin, repMax: ex.tempo?.startsWith('iso') ? 45 : ph.repMax,
        targetRpe: sensitive ? ph.rpe - 1 : ph.rpe,
        suggestedWeight: sug.weight, restSec: ex.pattern === 'core' || ex.pattern === 'hombro-sano' ? 60 : ph.restSec,
        tempo: ex.tempo && ex.tempo.startsWith('iso') ? ex.tempo : ph.tempo,
        rir: sensitive ? `${ph.rir}+1` : ph.rir,
        method: ph.method,
        sets: Array.from({ length: sets }, () => ({ reps: 0, weight: sug.weight ?? 0, done: false })),
        note: [pick.swapped ? `Sustituye a ${EX[pick.swapped].name} (lesión o articulación sensible)` : '', sug.reason, sensitive ? 'Articulación sensible: RPE -1.' : ''].filter(Boolean).join(' · '),
      }
      blocks.push(b)
    }
    // Híbrido: metcon al final del 2.º y 3.er día de fuerza de la semana
    if (p.trainingStyle === 'hibrido' && (dt.index === 1 || dt.index === 2)) {
      const mc = metconFor(p, date, week)
      if (mc) { blocks.push(mc); title += ' + Metcon' }
    }
  } else {
    title = 'Cardio Z2 + Movilidad'
    const age = ageFrom(p.birthDate)
    const minutes = Math.min(15 + (week - 1) * 2, 40)
    const cardioPick = week >= 9 ? CARDIO_ROT[(dt.index + week) % CARDIO_ROT.length] : dt.index % 2 ? 'eliptica' : 'bici'
    const cardioId = pickExercise(cardioPick, p, sessions, date, week)?.id ?? 'bici'
    const c: CardioBlock = { kind: 'cardio', exerciseId: cardioId, targetMin: minutes, targetHr: 180 - age, minutes: 0, done: false }
    blocks.push(c)
    for (const id of MOBILITY.filter((m) => !effective(p).banned.includes(m))) {
      const m: MobilityBlock = { kind: 'movilidad', exerciseId: id, targetSets: 2, targetReps: id === 'colgarse' ? '20 s' : id === '90-90' || id === 'flexor-cadera' ? '30 s/lado' : '8/lado', done: false }
      blocks.push(m)
    }
  }
  return { date, title, week, phase: ph.name, blocks, status: 'planificada' }
}

// ===== Métricas =====
export const e1rm = (w: number, reps: number) => (reps > 0 && w > 0 ? w * (1 + reps / 30) : 0)

export function bestE1rm(b: StrengthBlock) {
  return Math.max(0, ...b.sets.filter((s) => s.done).map((s) => e1rm(s.weight, s.reps)))
}

export function sessionVolume(s: Session) {
  return s.blocks.reduce((v, b) => (b.kind === 'fuerza' ? v + b.sets.filter((x) => x.done).reduce((a, x) => a + x.reps * x.weight, 0) : v), 0)
}

export function isBlockDone(b: Block) {
  return b.kind === 'fuerza' ? b.sets.every((s) => s.done) : b.done
}
