import { setAvatarSex } from './sprites'
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from './db'
import type { ActivityLog, BodyLog, MealLog, MealPlan, Profile, Session } from './types'
import { targets, type Targets } from './engine/nutrition'
import { today } from './engine/dates'
import { computeGame, type GameState } from './engine/game'
import { backupInfo, requestPersistence, writeBackup, type BackupStatus } from './backup'

interface Ctx {
  profile: Profile
  sessions: Session[]
  body: BodyLog[]
  meals: MealLog[]
  plans: MealPlan[]
  activities: ActivityLog[]
  t: Targets
  game: GameState
  toast: (msg: string) => void
  backup: { status: BackupStatus; last?: string; folder?: string }
  refreshBackup: () => Promise<void>
  checkpoint: () => void
  fights: Record<string, { action: string; dmg: number }> // golpe final por semana
  story: StoryState
}
export interface StoryState { done: string[]; flags: Record<string, boolean>; log: { chapter: string; choice: string }[] }
const C = createContext<Ctx | null>(null)
export const useApp = () => useContext(C)!

export function useProfile() {
  return useLiveQuery(() => db.profile.get('me'), [], 'loading' as const)
}

export function Provider({ profile, children }: { profile: Profile; children: ReactNode }) {
  setAvatarSex(profile.sex === 'm' ? 'm' : 'h')
  const qs = useLiveQuery(() => db.sessions.toArray(), [])
  const qb = useLiveQuery(() => db.body.toArray(), [])
  const qm = useLiveQuery(() => db.meals.toArray(), [])
  const qp = useLiveQuery(() => db.plans.toArray(), [])
  const qa = useLiveQuery(() => db.activities.toArray(), [])
  const qmeta = useLiveQuery(() => db.meta.toArray(), [])
  // Hasta que no han cargado todas las tablas, el nivel calculado sería falso (más bajo)
  const ready = [qs, qb, qm, qp, qa, qmeta].every((x) => x !== undefined)
  const sessions = useMemo(() => qs ?? [], [qs]), body = useMemo(() => qb ?? [], [qb]), meals = useMemo(() => qm ?? [], [qm])
  const plans = useMemo(() => qp ?? [], [qp]), activities = useMemo(() => qa ?? [], [qa]), metaRows = useMemo(() => qmeta ?? [], [qmeta])
  const fights = useMemo(() => Object.fromEntries(metaRows.filter((r) => r.key.startsWith('fight:')).map((r) => [r.key.slice(6), r.value])), [metaRows])
  const story: StoryState = useMemo(() => metaRows.find((r) => r.key === 'story')?.value ?? { done: [], flags: {}, log: [] }, [metaRows])
  const t = useMemo(() => targets(profile, body, meals, today(), activities), [profile, body, meals, activities])
  const game = useMemo(() => computeGame(profile, sessions, body, meals, plans, t, activities), [profile, sessions, body, meals, plans, t, activities])

  const [msg, setMsg] = useState<string | null>(null)
  const timer = useRef<number>(0)
  const toast = (m: string) => {
    setMsg(m)
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMsg(null), 2400)
  }

  // Copia automática: tras cada cambio, espera 3 s y sobrescribe el archivo vinculado
  const [backup, setBackup] = useState<Ctx['backup']>({ status: 'none' })
  const refreshBackup = async () => setBackup(await backupInfo())
  useEffect(() => { requestPersistence(); refreshBackup() }, [])
  // La copia se guarda en momentos clave (bloque completado, sesión terminada, comida registrada,
  // pesaje, cambio en el menú) y también al salir o minimizar la app.
  const pending = useRef<number>(0)
  const checkpoint = () => {
    clearTimeout(pending.current)
    pending.current = window.setTimeout(async () => {
      const info = await backupInfo()
      if (info.status === 'ok') await writeBackup()
      setBackup(await backupInfo())
    }, 1200)
  }
  useEffect(() => {
    const onHide = () => { if (document.visibilityState === 'hidden') writeBackup().then(refreshBackup) }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [])

  // Subida de nivel
  const [lvlUp, setLvlUp] = useState<number | null>(null)
  const prevXp = useRef<number | null>(null)
  useEffect(() => {
    if (!ready) return // con datos a medio cargar el nivel sale más bajo y luego «sube» de mentira
    let seen = 0
    try { seen = Number(localStorage.getItem('forja:lvl') || 0) } catch {}
    if (seen && game.level > seen) setLvlUp(game.level)
    // nunca se rebaja: si el nivel baja un momento al recalcular, no vuelve a saltar la pantalla
    try { localStorage.setItem('forja:lvl', String(Math.max(seen, game.level))) } catch {}
    if (prevXp.current !== null && game.xp > prevXp.current) toast(`+${game.xp - prevXp.current} XP`)
    prevXp.current = game.xp
  }, [ready, game.xp, game.level])

  return (
    <C.Provider value={{ profile, sessions, body, meals, plans, activities, t, game, toast, backup, refreshBackup, checkpoint, fights, story }}>
      {children}
      {msg && <div className="toast"><div className="win">{msg}</div></div>}
      {lvlUp && (
        <div className="overlay" onClick={() => setLvlUp(null)}>
          <div className="win center">
            <div className="lvlup">¡NIVEL {lvlUp}!</div>
            <p className="mono">{profile.name} se vuelve más fuerte.</p>
            <p className="sub">Título: <span className="gold">{game.title}</span></p>
            <div className="grid4 mono small mt">
              {Object.entries(game.stats).map(([k, v]) => <div key={k}>{k}<br /><b className="gold">{v}</b></div>)}
            </div>
            <button className="btn gold block mt">Continuar</button>
          </div>
        </div>
      )}
    </C.Provider>
  )
}
