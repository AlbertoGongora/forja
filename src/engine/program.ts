import type { Block, CardioBlock, Joint, MobilityBlock, Profile, Session, StrengthBlock } from '../types'
import { ageFrom, daysBetween, parse } from './dates'
import { EX } from './exercises'

// ===== Fases: empezar MUY suave y acelerar con datos =====
export interface Phase {
  name: string
  desc: string
  sets: number
  repMin: number
  repMax: number
  rpe: number
  maxExercises: number
  deload: boolean
}

export function weekNumber(p: Profile, date: string) {
  return Math.max(1, Math.floor(daysBetween(p.programStart, date) / 7) + 1)
}

export function phaseFor(week: number): Phase {
  if (week <= 2) return { name: 'Despertar I', desc: 'Aprender recorridos y despertar articulaciones. Nada de esfuerzo real.', sets: 2, repMin: 12, repMax: 15, rpe: 5, maxExercises: 4, deload: false }
  if (week <= 4) return { name: 'Despertar II', desc: 'Tendones y articulaciones se adaptan. Sigue sobrando energía: es a propósito.', sets: 2, repMin: 12, repMax: 15, rpe: 6, maxExercises: 5, deload: false }
  if (week <= 8) return { name: 'Cimientos', desc: 'Más volumen, aún lejos del fallo. Empieza a construir músculo.', sets: 3, repMin: 10, repMax: 12, rpe: 7, maxExercises: 6, deload: false }
  // A partir de la semana 9: ciclos de 4 semanas (3 carga + 1 descarga)
  const inCycle = (week - 9) % 4
  if (inCycle === 3) return { name: 'Descarga', desc: 'Semana suave para consolidar. Menos series, mismo peso o algo menos.', sets: 2, repMin: 8, repMax: 12, rpe: 6, maxExercises: 6, deload: true }
  return { name: 'Forja', desc: 'Progresión real: rango 8-12, cerca del fallo pero con técnica perfecta.', sets: 3, repMin: 8, repMax: 12, rpe: 7 + (inCycle === 2 ? 1 : 0), maxExercises: 6, deload: false }
}

// ===== Plantillas de días de fuerza (full body) =====
const TEMPLATES: { title: string; list: string[] }[] = [
  { title: 'Fuerza A · Empuje + Pierna', list: ['prensa', 'jalon-neutro', 'press-pecho', 'femoral-sent', 'face-pull', 'dead-bug', 'triceps-polea'] },
  { title: 'Fuerza B · Cadera + Espalda', list: ['hip-thrust', 'remo-maquina', 'press-incl', 'ext-cuad', 'pallof', 'curl-polea', 'abductor'] },
  { title: 'Fuerza C · Equilibrio', list: ['prensa-alta', 'jalon-neutro', 'remo-maquina', 'rot-externa', 'bird-dog', 'elev-lat', 'gemelo'] },
]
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
  if (!h.length) return { weight: null, reason: 'Primera vez: elige un peso con el que podrías hacer 4-5 reps más. La app aprende de ahí.' }
  const last = h[0].b
  const done = last.sets.filter((s) => s.done && s.reps > 0)
  const w = Math.max(...done.map((s) => s.weight), 0)
  if (!done.length) return { weight: last.suggestedWeight, reason: 'Última vez sin datos: repetimos.' }
  if (ex.increment === 0) return { weight: w, reason: 'Peso corporal: progresa en reps o tiempo.' }
  if (last.pain) return { weight: roundTo(w * 0.8, ex.increment), reason: `Molestia de ${last.pain} la última vez: bajamos un 20 %.` }
  if (ph.deload) return { weight: roundTo(w * 0.9, ex.increment), reason: 'Semana de descarga: -10 %.' }
  const allTop = done.length >= last.targetSets && done.every((s) => s.reps >= last.repMax)
  const avgRpe = done.reduce((a, s) => a + (s.rpe ?? last.targetRpe), 0) / done.length
  if (allTop && avgRpe <= ph.rpe + 0.5) return { weight: w + ex.increment, reason: `Completaste ${last.repMax} reps en todas: +${ex.increment} kg.` }
  const missed = done.some((s) => s.reps < last.repMin)
  if (missed && h[1]?.b.sets.some((s) => s.done && s.reps < h[1].b.repMin))
    return { weight: roundTo(w - ex.increment, ex.increment), reason: 'Dos sesiones sin llegar al mínimo: bajamos un escalón.' }
  return { weight: w, reason: 'Mismo peso: busca sumar reps hasta el tope del rango.' }
}

function pickExercise(id: string, p: Profile, sessions: Session[], date: string, week: number): { id: string; swapped?: string } {
  let cur = id
  const seen = new Set<string>()
  while (!seen.has(cur)) {
    seen.add(cur)
    const ex = EX[cur]
    const banned = p.bannedExercises.includes(cur)
    const hurts = painCount(sessions, cur, date) >= 2
    // Las 2 primeras semanas, si la articulación es sensible, empieza por la variante amable
    const early = week <= 2 && ex.stress.some((j) => p.sensitiveJoints.includes(j)) && !!ex.alt
    if ((banned || hurts || early) && ex.alt) cur = ex.alt
    else break
  }
  return cur === id ? { id } : { id: cur, swapped: id }
}

export function planSession(p: Profile, date: string, sessions: Session[]): Session | null {
  const dt = dayType(p, date)
  if (dt.type === 'descanso') return null
  const week = weekNumber(p, date)
  const ph = phaseFor(week)
  const blocks: Block[] = []
  let title: string

  if (dt.type === 'fuerza') {
    const tpl = TEMPLATES[dt.index % TEMPLATES.length]
    title = tpl.title
    for (const raw of tpl.list.slice(0, ph.maxExercises)) {
      const pick = pickExercise(raw, p, sessions, date, week)
      const ex = EX[pick.id]
      const sensitive = ex.stress.some((j: Joint) => p.sensitiveJoints.includes(j))
      const sug = suggestWeight(sessions, pick.id, date, ph)
      const sets = ex.pattern === 'core' || ex.pattern === 'hombro-sano' ? 2 : ph.sets
      const b: StrengthBlock = {
        kind: 'fuerza', exerciseId: pick.id, targetSets: sets,
        repMin: ph.repMin, repMax: ph.repMax,
        targetRpe: sensitive ? ph.rpe - 1 : ph.rpe,
        suggestedWeight: sug.weight, restSec: ph.sets >= 3 ? 120 : 90,
        sets: Array.from({ length: sets }, () => ({ reps: 0, weight: sug.weight ?? 0, done: false })),
        note: [pick.swapped ? `Cambiado por ${EX[pick.swapped].name}` : '', sug.reason, sensitive ? 'Articulación sensible: RPE -1.' : ''].filter(Boolean).join(' · '),
      }
      blocks.push(b)
    }
  } else {
    title = 'Cardio Z2 + Movilidad'
    const age = ageFrom(p.birthDate)
    const minutes = Math.min(15 + (week - 1) * 2, 40)
    const cardioId = pickExercise(dt.index % 2 ? 'eliptica' : 'bici', p, sessions, date, week).id
    const c: CardioBlock = { kind: 'cardio', exerciseId: cardioId, targetMin: minutes, targetHr: 180 - age, minutes: 0, done: false }
    blocks.push(c)
    for (const id of MOBILITY) {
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
