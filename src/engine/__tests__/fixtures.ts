import type { BodyLog, MealLog, Profile } from '../../types'

/** Perfil de prueba: hombre de 38 años, 168 cm, 104 kg, keto, perder, L-X-V, rodilla sensible */
export function profile(over: Partial<Profile> = {}): Profile {
  return {
    id: 'me', name: 'Test', sex: 'h', birthDate: '1988-01-01', heightCm: 168, startWeightKg: 104,
    activity: 1.375, dietMode: 'keto', goal: 'perder', trainingDays: [1, 3, 5],
    programStart: '2026-12-07', createdAt: '2026-12-07', sensitiveJoints: [], injuries: ['rodilla-general'], bannedExercises: [],
    diners: 1, batchCooking: true, dislikedFoods: [], rewardText: '', experience: 'reinicio', weekOffset: 0, household: [], menuMode: 'solo',
    ...over,
  } as Profile
}

export const weigh = (date: string, kg: number): BodyLog => ({ date, weightKg: kg })

/** Día completo registrado: desayuno, comida y cena con el total de kcal repartido */
export function fullDay(date: string, kcal: number): MealLog[] {
  return (['desayuno', 'comida', 'cena'] as const).map((slot) => ({ id: `${date}|${slot}`, date, slot, status: 'comido', kcal: Math.round(kcal / 3), protein: 50, netCarbs: 8, fat: 60 }))
}
