import Dexie, { type EntityTable } from 'dexie'
import type { ActivityLog, BodyLog, MealLog, MealPlan, Profile, Session } from './types'

// Todo se guarda en el móvil (IndexedDB). Sin servidor, funciona offline.
export const db = new Dexie('forja') as Dexie & {
  profile: EntityTable<Profile, 'id'>
  sessions: EntityTable<Session, 'id'>
  body: EntityTable<BodyLog, 'date'>
  plans: EntityTable<MealPlan, 'id'>
  meals: EntityTable<MealLog, 'id'>
  meta: EntityTable<{ key: string; value: any }, 'key'>
  activities: EntityTable<ActivityLog, 'id'>
}

db.version(1).stores({
  profile: 'id',
  sessions: '++id, date, status',
  body: 'date',
  plans: '++id, weekStart',
  meals: 'id, date',
})
// v2: tabla meta (archivo de copia vinculado, fecha de última copia)
db.version(2).stores({ meta: 'key' })
// v3: sesiones libres de otros deportes
db.version(3).stores({ activities: '++id, date, sportId' })

export async function exportAll() {
  return {
    app: 'forja',
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: await db.profile.toArray(),
    sessions: await db.sessions.toArray(),
    body: await db.body.toArray(),
    plans: await db.plans.toArray(),
    meals: await db.meals.toArray(),
    activities: await db.activities.toArray(),
    meta: (await db.meta.toArray()).filter((r) => r.key.startsWith('fight:') || r.key === 'story'),
  }
}

export async function importAll(data: any) {
  if (data?.app !== 'forja') throw new Error('Archivo no válido')
  await db.transaction('rw', [db.profile, db.sessions, db.body, db.plans, db.meals, db.activities], async () => {
    await Promise.all([db.profile.clear(), db.sessions.clear(), db.body.clear(), db.plans.clear(), db.meals.clear(), db.activities.clear()])
    await db.profile.bulkPut(data.profile ?? [])
    await db.sessions.bulkPut(data.sessions ?? [])
    await db.body.bulkPut(data.body ?? [])
    await db.plans.bulkPut(data.plans ?? [])
    await db.meals.bulkPut(data.meals ?? [])
    await db.activities.bulkPut(data.activities ?? [])
  })
  if (data.meta?.length) await db.meta.bulkPut(data.meta)
}

// Borra TODO (perfil, entrenos, medidas, menús) y deja la app como recién instalada
export async function resetAll() {
  try {
    Object.keys(localStorage).filter((k) => k.startsWith('forja:')).forEach((k) => localStorage.removeItem(k))
  } catch {}
  db.close()
  await Dexie.delete('forja')
  location.reload()
}
