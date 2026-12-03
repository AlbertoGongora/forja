import type { Member, PlannedMeal, Profile, SportLevel } from '../types'
import { ageFrom } from './dates'
import { FOODS } from './foods'
import { mealIng, mealMacros } from './recipes'
import type { Targets } from './nutrition'

// ===== Modo familia =====
// Todos comen el mismo plato. Quien no hace keto recibe una guarnición de hidratos
// que encaja con el plato (arroz, pasta, patata, pan…). Menores de 18: siempre dieta normal.

const PAL_ADULT: Record<SportLevel, number> = { ninguno: 1.35, ocasional: 1.5, regular: 1.65, competicion: 1.85 }
const PAL_KID: Record<SportLevel, number> = { ninguno: 1.45, ocasional: 1.6, regular: 1.75, competicion: 1.95 }

export const SIDE: Record<string, string> = {
  tikka: 'arroz', 'curry-rojo': 'arroz', bulgogi: 'arroz', 'cerdo-soja': 'arroz',
  chili: 'tortilla_trigo', 'fajita-bowl': 'tortilla_trigo',
  albondigas: 'pasta', 'gambas-ajillo': 'pasta',
  moussaka: 'patata', 'salmon-esparragos': 'patata', 'bacalao-pisto': 'patata', 'pollo-cajun': 'patata',
  kofta: 'pan_pita', 'ensalada-griega': 'pan_pita', burger: 'pan_hamburguesa',
  shakshuka: 'pan', 'tortilla-feta': 'pan', 'revuelto-aguacate': 'pan',
  'yogur-bowl': 'platano', 'chia-pudding': 'platano',
}
const SIDE_SHARE: Record<string, number> = { desayuno: 0.25, comida: 0.375, cena: 0.375, snack: 0 }

export const isMinor = (m: Member) => ageFrom(m.birthDate) < 18
export const memberDiet = (m: Member) => (isMinor(m) ? 'normal' : m.diet)

// Estimación de gasto diario: Mifflin-St Jeor (adultos) o Schofield (menores) × actividad
export function memberKcal(m: Member) {
  const age = ageFrom(m.birthDate)
  const W = m.weightKg
  let bmr: number
  if (age >= 18) bmr = 10 * W + 6.25 * m.heightCm - 5 * age + (m.sex === 'h' ? 5 : -161)
  else if (m.sex === 'h') bmr = age < 3 ? 59.5 * W - 30 : age < 10 ? 22.7 * W + 495 : 17.5 * W + 651
  else bmr = age < 3 ? 58.3 * W - 31 : age < 10 ? 22.5 * W + 499 : 12.2 * W + 746
  return Math.round(bmr * (age >= 18 ? PAL_ADULT : PAL_KID)[m.sport])
}

export interface Portion {
  member: Member
  kcal: number
  diet: string
  plate: number // multiplicador de tu ración del plato
  sideCarbsDay: number
}

export function portions(p: Profile, t: Targets): Portion[] {
  return (p.household ?? []).map((m) => {
    const kcal = memberKcal(m)
    const diet = memberDiet(m)
    // Normal: ~45 % de hidratos, asumiendo que ~25 % llega fuera del menú (fruta, leche, meriendas)
    const carbTarget = diet === 'keto' ? 0 : diet === 'lowcarb' ? 90 : ((kcal * 0.45) / 4) * 0.75
    const plateCarbs = t.carbLimit * (kcal / t.kcal) // lo que ya aporta el plato keto
    const sideCarbsDay = Math.max(0, carbTarget - plateCarbs)
    const sideKcal = sideCarbsDay * 4.8 // ~kcal por g de HC en arroz/pasta/patata/pan
    const plate = Math.round(Math.min(1.6, Math.max(0.3, (kcal - sideKcal) / t.kcal)) * 20) / 20
    return { member: m, kcal, diet, plate, sideCarbsDay: Math.round(sideCarbsDay) }
  })
}

export function sideFor(m: PlannedMeal, por: Portion): { food: string; grams: number } | null {
  const food = SIDE[m.recipeId]
  const share = SIDE_SHARE[m.slot] ?? 0
  if (!food || !share || por.sideCarbsDay <= 0) return null
  const carbs = por.sideCarbsDay * share
  return { food, grams: Math.max(10, Math.round((carbs / (FOODS[food].c / 100)) / 5) * 5) }
}

// Ingredientes totales de una comida para todo el hogar (sin multiplicar por lote)
export function familyMeal(m: PlannedMeal, pors: Portion[]) {
  const plateTotal = 1 + pors.reduce((a, x) => a + x.plate, 0)
  const ing = mealIng(m).map(([f, g, was]) => ({ food: f, grams: g * m.factor * plateTotal, was }))
  const sides: Record<string, number> = {}
  for (const x of pors) {
    const s = sideFor(m, x)
    if (s) sides[s.food] = (sides[s.food] ?? 0) + s.grams
  }
  return { plateTotal, ing, sides, kcalYou: mealMacros(m).kcal }
}
