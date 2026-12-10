import { addDays, mondayOf, today } from '../engine/dates'
import { Select, DateInput, type Opt } from '../Pickers'
import { useRef, useState } from 'react'
import { useApp } from '../store'
import { Bar, Win, ensurePlan } from '../ui'
import { RARITY_ICON, BESTIARY_TIERS, WEEK_BOSSES } from '../engine/encounters'
import { EPIC_UNLOCKS, TITLES } from '../engine/game'
import { Sprite } from '../sprites'
import { InjuryChips } from './Injuries'
import { SportsPicker } from './Sports'
import { CookPrefs } from './CookPrefs'
import { TrainingStylePicker } from './TrainingStyle'
import { Cookbook } from './Cookbook'
import { LEVELS, STYLES } from '../engine/recipes'
import { DEFAULT_STYLES } from '../engine/mealplan'
import { sportById } from '../engine/sports'
import { StoryPanel } from './Story'
import { HouseholdPanel } from './Household'
import { InstallButton, VersionInfo } from '../install'
import { AvatarPicker } from './Avatar'
import { DEFAULT_AVATAR } from '../sprites'
import { legacyInjuries } from '../engine/injuries'
import { fmt } from '../engine/dates'
import { EXERCISES } from '../engine/exercises'
import { db, exportAll, importAll, resetAll } from '../db'
import { BACKUP_NAME, linkBackupFolder, markExported, readBackupFile, reconnectBackup, unlinkBackup, writeBackup } from '../backup'
import type { Profile } from '../types'

const STAT_INFO: Record<string, string> = {
  FUE: 'Sube con tus 1RM estimados y sesiones de fuerza',
  VIT: 'Minutos de cardio y constancia',
  DEF: 'Sesiones sin molestias y movilidad: tu armadura articular',
  ESP: 'Días de dieta cumplida y comidas registradas',
}

export function Hero({ initialTab = 'hoja' }: { initialTab?: 'hoja' | 'historia' | 'trofeos' | 'ajustes' }) {
  const { profile: p, game, fights } = useApp()
  const [tab, setTab] = useState<'hoja' | 'historia' | 'trofeos' | 'ajustes'>(initialTab)
  return (
    <>
      <div className="row" style={{ marginBottom: 12 }}>
        {(['hoja', 'historia', 'trofeos', 'ajustes'] as const).map((t) => (
          <button key={t} className={`btn grow sm ${tab === t ? 'gold' : 'ghost'}`} onClick={() => setTab(t)}>{t === 'hoja' ? 'Ficha' : t === 'historia' ? 'Historia' : t === 'trofeos' ? 'Trofeos' : '⚙️'}</button>
        ))}
      </div>
      {tab === 'hoja' && (
        <>
          <Win title="Ficha de personaje">
            <div className="row between">
              <Sprite name={p.avatar ?? DEFAULT_AVATAR} size={64} />
              <div className="grow"><div style={{ fontSize: 18, fontWeight: 800 }}>{p.name}</div><div className="sub">{game.title}</div></div>
              <div className="mono gold" style={{ fontSize: 24, fontWeight: 800 }}>Nv {game.level}</div>
            </div>
            <Bar kind="xp" value={game.xp - game.prevXp} max={game.nextXp - game.prevXp} label={`EXP total ${game.xp}`} right={`faltan ${game.nextXp - game.xp}`} />
            <hr />
            {Object.entries(game.stats).map(([k, v]) => (
              <div key={k} style={{ marginBottom: 8 }}>
                <div className="stat"><b className="gold">{k}</b><div className="bar mp"><i style={{ width: `${v}%` }} /></div><span>{v}</span></div>
                <div className="sub small" style={{ marginLeft: 50 }}>{STAT_INFO[k]}</div>
              </div>
            ))}
            <hr />
            <div className="grid3 mono center small">
              <div><b className="gold">{game.streak}</b><div className="sub">racha</div></div>
              <div><b className="gold">{game.clearedDays}</b><div className="sub">días limpios</div></div>
              <div><b className="gold">{game.trophies.length}</b><div className="sub">jefes</div></div>
            </div>
          </Win>
          <Win title="🗝️ Hitos épicos">
            {EPIC_UNLOCKS.map((u) => {
              const got = game.level >= u.level
              return (
                <div key={u.level} className="item row" style={{ opacity: got ? 1 : 0.55 }}>
                  <span style={{ fontSize: 22 }}>{got ? u.icon : '🔒'}</span>
                  <div className="grow">
                    <b className="small">Nv {u.level} · {u.name}</b> {u.building && <span className="pill">🔨 En construcción</span>}
                    <div className="sub small">{u.desc}</div>
                  </div>
                </div>
              )
            })}
            <div className="sub small mt">Siguiente título: {(() => { const n = TITLES.find(([l]) => l > game.level); return n ? `${p.sex === 'm' ? n[2] : n[1]} (nivel ${n[0]})` : 'ninguno: has llegado a la cima' })()}</div>
          </Win>
          <Win title="Clases">
            {game.jobs.map((j) => (
              <div key={j.id} className="item row" style={{ opacity: j.unlocked ? 1 : 0.4 }}>
                <span style={{ fontSize: 24 }}>{j.unlocked ? j.icon : '🔒'}</span>
                <div className="grow"><b>{j.name}</b> {j.unlocked && <span className="mono gold small">Nv {j.level}</span>}<div className="sub small">{j.desc}</div></div>
              </div>
            ))}
            <div className="sub small mt">{(p.sports ?? []).length ? 'Registra sesiones en «Actividad libre» (Hoy o Entreno) para subir tus clases de deporte.' : 'Añade otros deportes en ⚙️ Ajustes → Entreno: cada uno trae su propia clase.'}</div>
          </Win>
        </>
      )}
      {tab === 'trofeos' && (
        <>
          <Win title="🏆 Vitrina de trofeos">
            {game.trophies.length === 0 ? <div className="sub">Derrota a tu primer jefe del viernes para estrenar la vitrina.</div> : (
              <div className="ach">
                {game.trophies.map((t) => (
                  <div key={t.weekStart} className="center">
                    <div className="row" style={{ justifyContent: 'center' }}><Sprite name={t.name.replace('Trofeo: ', '')} size={56} /><span style={{ fontSize: 26 }}>{RARITY_ICON[t.rarity]}</span></div>
                    <b className="small">{t.name.replace('Trofeo: ', '')}</b>
                    <div className="sub small">Semana {fmt(t.weekStart)} · {t.pct}%</div>
                    {fights[t.weekStart] && <div className="small gold">con {fights[t.weekStart].action}</div>}
                  </div>
                ))}
              </div>
            )}
          </Win>
          <Win title={`📖 Bestiario ${game.defeatedNames.filter((n) => !WEEK_BOSSES.some((b) => b.name === n)).length}/${Object.values(BESTIARY_TIERS).flat().length}`}>
            <div className="sub small">Criaturas de la mitología y el folclore. Derrota una para registrarla. Los rangos se desbloquean al subir de nivel (cada 5 niveles).</div>
            {Object.entries(BESTIARY_TIERS).map(([tier, list]) => (
              <div key={tier}>
                <h3 style={{ marginTop: 12 }}>Rango {tier} {game.level < (Number(tier) - 1) * 5 + 1 && <span className="sub">· desde nivel {(Number(tier) - 1) * 5 + 1}</span>}</h3>
                <div className="grid4">
                  {list.map((n) => {
                    const seen = game.defeatedNames.includes(n)
                    return (
                      <div key={n} className="center" style={{ fontSize: 10, lineHeight: 1.15 }}>
                        <div style={{ display: 'flex', justifyContent: 'center', filter: seen ? 'none' : 'brightness(0)', opacity: seen ? 1 : 0.5 }}><Sprite name={n} size={40} /></div>
                        <div className={seen ? '' : 'sub'}>{seen ? n : '???'}</div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
            <h3 style={{ marginTop: 12 }}>Jefes del viernes</h3>
            <div className="grid4">
              {WEEK_BOSSES.map((b) => {
                const seen = game.defeatedNames.includes(b.name)
                return (
                  <div key={b.name} className="center" style={{ fontSize: 10, lineHeight: 1.15 }}>
                    <div style={{ display: 'flex', justifyContent: 'center', filter: seen ? 'none' : 'brightness(0)', opacity: seen ? 1 : 0.5 }}><Sprite name={b.name} size={44} /></div>
                    <div className={seen ? 'gold' : 'sub'}>{seen ? b.name : '???'}</div>
                  </div>
                )
              })}
            </div>
          </Win>
          <Win title="Logros">
            <div className="ach">
              {game.achievements.map((a) => (
                <div key={a.id} className={a.got ? '' : 'off'}>
                  <div style={{ fontSize: 22 }}>{a.icon}</div>
                  <b>{a.name}</b>
                  <div className="sub">{a.desc}</div>
                </div>
              ))}
            </div>
          </Win>
        </>
      )}
      {tab === 'historia' && <StoryPanel />}
      {tab === 'ajustes' && <Settings />}
    </>
  )
}

const DOW = [[1, 'L'], [2, 'M'], [3, 'X'], [4, 'J'], [5, 'V'], [6, 'S'], [0, 'D']] as const

async function doExport() {
  const blob = new Blob([JSON.stringify(await exportAll(), null, 1)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  const d = new Date()
  a.download = `forja-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`
  a.click()
  await markExported()
}

function ResetFlow({ onClose }: { onClose: () => void }) {
  const { profile: p } = useApp()
  const [stage, setStage] = useState<1 | 2>(1)
  const [busy, setBusy] = useState(false)
  return (
    <div className="overlay" onClick={onClose}>
      <div className="win" onClick={(e) => e.stopPropagation()}>
        {stage === 1 ? (
          <>
            <h2>🚪 Cerrar sesión y reiniciar</h2>
            <p className="small">Se borrarán <b>todos</b> los datos de <b>{p.name}</b> en este móvil: perfil, entrenos, pesos, medidas, menús, trofeos y nivel.</p>
            <p className="small">La app volverá al formulario inicial para que la use otra persona o para empezar de cero.</p>
            <p className="small gold">Consejo: exporta una copia antes. Podrás importarla más tarde. Si tienes la copia automática activada, el archivo {BACKUP_NAME} de tu carpeta NO se borra.</p>
            <button className="btn block" onClick={doExport}>💾 Exportar copia primero</button>
            <div className="row mt">
              <button className="btn ghost grow" onClick={onClose}>Cancelar</button>
              <button className="btn warn grow" onClick={() => setStage(2)}>Continuar</button>
            </div>
          </>
        ) : (
          <>
            <h2 className="danger">⚠️ ¿Estás seguro?</h2>
            <p className="small">Esto <b>no se puede deshacer</b>. Si no has exportado una copia, el progreso de {p.name} se perderá para siempre.</p>
            <div className="row mt">
              <button className="btn ghost grow" onClick={onClose}>No, volver</button>
              <button className="btn warn grow" disabled={busy} onClick={async () => { setBusy(true); await resetAll() }}>{busy ? 'Borrando…' : 'Sí, borrar todo'}</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function BackupPanel() {
  const { backup, refreshBackup, toast } = useApp()
  const fileRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [confirmImport, setConfirmImport] = useState<any>(null)
  const last = backup.last ? new Date(backup.last).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'nunca'
  const run = async (fn: () => Promise<any>, ok: string) => {
    setBusy(true)
    try { const r = await fn(); toast(r === false ? 'No se pudo completar' : ok) } catch (e: any) { if (e?.name !== 'AbortError') toast('No se pudo completar') }
    await refreshBackup(); setBusy(false)
  }
  return (
    <Win title="💾 Copia de seguridad">
      {backup.status === 'unsupported' ? (
        <div className="sub small">Este navegador no permite guardar en una carpeta (en iPhone y Firefox no existe). Usa Exportar de vez en cuando.</div>
      ) : (
        <>
          <div className="small">
            <b>Copia automática en carpeta:</b>{' '}
            {backup.status === 'ok' && <span className="ok">✔ activa{backup.folder ? ` · carpeta "${backup.folder}"` : ''}</span>}
            {backup.status === 'none' && <span className="sub">desactivada</span>}
            {backup.status === 'needs-permission' && <span className="gold">en pausa: falta tu permiso</span>}
            {backup.status === 'error' && <span className="danger">error</span>}
          </div>
          <div className="sub small">Última copia: {last}</div>
          {backup.status === 'none' && (
            <>
              <div className="sub small mt">Elige (o crea) una carpeta, por ejemplo "Forja" dentro de Documentos. La app creará <b>{BACKUP_NAME}</b> y lo irá actualizando sola tras cada cambio. Siempre un único archivo.</div>
              <button className="btn gold block mt" disabled={busy} onClick={() => run(linkBackupFolder, '📁 Copia automática activada')}>📁 Elegir carpeta para la copia</button>
            </>
          )}
          {backup.status === 'needs-permission' && <button className="btn gold block mt" disabled={busy} onClick={() => run(reconnectBackup, '📁 Reconectada')}>📁 Reconectar (1 toque)</button>}
          {(backup.status === 'ok' || backup.status === 'error') && (
            <div className="row mt wrap">
              <button className="btn sm grow" disabled={busy} onClick={() => run(() => writeBackup(true), 'Copia guardada')}>Guardar ahora</button>
              <button className="btn sm ghost grow" disabled={busy} onClick={async () => { try { setConfirmImport(await readBackupFile()) } catch { toast('No se pudo leer el archivo') } }}>Restaurar desde la copia</button>
              <button className="btn sm ghost grow" disabled={busy} onClick={() => run(async () => { await unlinkBackup(); return linkBackupFolder() }, 'Carpeta cambiada')}>Cambiar carpeta</button>
            </div>
          )}
        </>
      )}
      <hr />
      <div className="sub small">Manual: descarga un archivo con fecha o carga uno anterior.</div>
      <div className="row mt">
        <button className="btn grow" onClick={async () => { await doExport(); refreshBackup() }}>Exportar</button>
        <button className="btn ghost grow" onClick={() => fileRef.current?.click()}>Importar</button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={async (e) => {
          const f = e.target.files?.[0]
          e.target.value = ''
          if (!f) return
          try { setConfirmImport(JSON.parse(await f.text())) } catch { toast('Archivo no válido') }
        }} />
      </div>
      {confirmImport && (
        <div className="overlay" onClick={() => setConfirmImport(null)}>
          <div className="win" onClick={(e) => e.stopPropagation()}>
            <h2>¿Restaurar esta copia?</h2>
            <p className="small">Copia de <b>{confirmImport?.profile?.[0]?.name ?? '¿?'}</b>{confirmImport?.exportedAt ? ` del ${new Date(confirmImport.exportedAt).toLocaleString('es-ES')}` : ''}. Sustituirá todos los datos actuales de este móvil.</p>
            <div className="row">
              <button className="btn ghost grow" onClick={() => setConfirmImport(null)}>Cancelar</button>
              <button className="btn gold grow" onClick={async () => {
                try { await importAll(confirmImport); toast('Datos restaurados') } catch { toast('Archivo no válido') }
                setConfirmImport(null)
              }}>Restaurar</button>
            </div>
          </div>
        </div>
      )}
    </Win>
  )
}

export const ACTIVITY_OPTS: Opt<number>[] = [
  { value: 1.2, label: 'Sedentaria', desc: 'Oficina, poco movimiento' },
  { value: 1.375, label: 'Ligera', desc: 'Algo de paseo, entreno 3-5 días' },
  { value: 1.55, label: 'Moderada', desc: 'Trabajo de pie o almacén' },
  { value: 1.725, label: 'Alta', desc: 'Trabajo físico duro' },
]

// Día de inicio: vale para menú, entreno, jefe semanal y XP
function StartDay() {
  const { profile: p, t, plans, meals, toast } = useApp()
  const cur = p.mealStart ?? p.createdAt ?? p.programStart
  const [pick, setPick] = useState<string | null>(null)
  const apply = async (v: string) => {
    const np: Profile = { ...p, mealStart: v, createdAt: v, programStart: mondayOf(v) }
    await db.profile.update('me', { mealStart: v, createdAt: v, programStart: mondayOf(v) })
    // El menú de la semana de inicio se rehace solo si aún no has registrado comidas en ella
    const ws = mondayOf(v)
    const logged = meals.some((m) => m.date >= ws && m.date <= addDays(ws, 6))
    if (!logged) await ensurePlan(np, t, plans, v, true)
    setPick(null)
    toast(logged ? '📅 Inicio cambiado. El menú de esa semana se mantiene porque ya tiene comidas registradas.' : '📅 Inicio cambiado y menú de esa semana rehecho')
  }
  return (
    <>
      <label className="f mt">Día de inicio<DateInput title="Día de inicio" value={cur} min={addDays(today(), -30)} max={addDays(today(), 14)} onChange={(v) => v !== cur && setPick(v)} /></label>
      <div className="sub small">Desde este día cuentan el menú, el entreno, el jefe semanal y la XP. Los ciclos siguen siendo de lunes a lunes.</div>
      {pick && (
        <div className="overlay" onClick={() => setPick(null)}>
          <div className="win" onClick={(e) => e.stopPropagation()}>
            <div className="win-head"><h2>📅 ¿Cambiar el inicio?</h2><button className="btn sm ghost" onClick={() => setPick(null)}>✕</button></div>
            <div className="small">Del <b>{fmt(cur)}</b> al <b>{fmt(pick)}</b>.</div>
            <ul className="small" style={{ paddingLeft: 18 }}>
              {pick > cur
                ? <li>Lo que registraste antes del {fmt(pick)} deja de contar para el jefe semanal y la XP de días completos.</li>
                : <li>Los días entre el {fmt(pick)} y el {fmt(cur)} sin registros contarán como no hechos.</li>}
              {mondayOf(pick) !== mondayOf(cur) && <li>Cambia el número de semana del programa (la fase de entreno).</li>}
              <li>El menú de esa semana se rehace si aún no tiene comidas registradas.</li>
            </ul>
            <button className="btn on block mt" onClick={() => apply(pick)}>Cambiar inicio</button>
            <button className="btn ghost block mt" onClick={() => setPick(null)}>Cancelar</button>
          </div>
        </div>
      )}
    </>
  )
}

function Settings() {
  const { profile: p } = useApp()
  const [reset, setReset] = useState(false)
  const [book, setBook] = useState(false)
  const save = (patch: Partial<Profile>) => db.profile.update('me', patch)
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

  if (book) return <Cookbook onClose={() => setBook(false)} />
  return (
    <>
      <Win title="📲 App">
        <InstallButton />
        <VersionInfo />
      </Win>
      <Win title="🧙 Avatar">
        <AvatarPicker sex={p.sex} value={p.avatar} onChange={(a) => save({ avatar: a })} />
      </Win>
      <Win title="Datos">
        <div className="grid2">
          <label className="f">Nombre<input value={p.name} onChange={(e) => save({ name: e.target.value })} /></label>
          <label className="f">Nacimiento<DateInput title="Fecha de nacimiento" value={p.birthDate} max={today()} onChange={(v) => save({ birthDate: v })} /></label>
          <label className="f">Altura cm<input type="number" value={p.heightCm} onChange={(e) => save({ heightCm: +e.target.value })} /></label>
          <label className="f">Peso inicial kg<input type="number" value={p.startWeightKg} onChange={(e) => save({ startWeightKg: +e.target.value })} /></label>
          <label className="f">Objetivo<Select title="Objetivo" value={p.goal} onChange={(v) => save({ goal: v })} options={[{ value: 'perder', label: 'Perder grasa' }, { value: 'mantener', label: 'Mantener' }, { value: 'ganar', label: 'Ganar músculo' }] as Opt<Profile['goal']>[]} /></label>
          <label className="f">Dieta<Select title="Dieta" value={p.dietMode} onChange={(v) => save({ dietMode: v })} options={[{ value: 'keto', label: 'Keto (≤30 g HC)' }, { value: 'lowcarb', label: 'Low-carb (≤90 g)' }, { value: 'normal', label: 'Normal' }] as Opt<Profile['dietMode']>[]} /></label>
          <label className="f" style={{ gridColumn: '1 / -1' }}>Actividad diaria<Select title="Actividad diaria" value={p.activity} onChange={(v) => save({ activity: v })} options={ACTIVITY_OPTS} /></label>
        </div>
        <label className="row small mt"><input type="checkbox" style={{ width: 'auto' }} checked={p.batchCooking} onChange={(e) => save({ batchCooking: e.target.checked })} /> Cocinar por lotes (2-3 días)</label>
        <label className="f mt">🎁 Premio real al derrotar al jefe del viernes<input placeholder="Ej.: cena fuera, un capricho…" value={p.rewardText ?? ''} onChange={(e) => save({ rewardText: e.target.value })} /></label>
        <label className="f mt">Alimentos que no quieres (separados por coma)<input value={p.dislikedFoods.join(', ')} onChange={(e) => save({ dislikedFoods: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })} /></label>
      </Win>
      <Win title="🍳 Cocina">
        <div className="small">{(p.cookStyles?.length ? p.cookStyles : DEFAULT_STYLES).map((id) => { const st = STYLES.find((x) => x.id === id)!; return `${st.icon} ${st.name}` }).join(' · ')}</div>
        <div className="small">Nivel: <b>{LEVELS.find((l) => l.v === (p.cookLevel ?? 2))!.name}</b></div>
        <details className="mt">
          <summary className="sub small">Cambiar tipo de cocina y nivel</summary>
          <div className="mt"><CookPrefs p={p} onChange={(v) => save(v)} /></div>
        </details>
        <div className="sub small mt">Se aplica a los menús nuevos. Para verlo ya, en Comida pulsa 🎲 Rehacer semana o 🎲 Rehacer día (lo que ya registraste no se toca).</div>
      </Win>
      <Win title="📖 Recetario">
        <div className="small">★ <b>{(p.favRecipes ?? []).length}</b> {(p.favRecipes ?? []).length === 1 ? 'favorita' : 'favoritas'} · 🚫 <b>{(p.bannedRecipes ?? []).length}</b> {(p.bannedRecipes ?? []).length === 1 ? 'descartada' : 'descartadas'}</div>
        <div className="sub small">Todas las recetas, marcar favoritas y recuperar las que descartaste.</div>
        <button className="btn block mt" onClick={() => setBook(true)}>📖 Abrir recetario</button>
      </Win>
      <Win title="Entreno">
        <div className="sub small">Días de entreno</div>
        <div className="row mt">
          {DOW.map(([d, l]) => <button key={d} className={`btn sm grow ${p.trainingDays.includes(d) ? 'on' : 'ghost'}`} onClick={() => save({ trainingDays: toggle(p.trainingDays, d) })}>{l}</button>)}
        </div>
        <h3 style={{ marginTop: 14 }}>Tipo de entreno</h3>
        <TrainingStylePicker value={p.trainingStyle} onChange={(v) => save({ trainingStyle: v })} />
        <div className="sub small">Las sesiones que ya has empezado no cambian; se aplica a las siguientes.</div>
        <h3 style={{ marginTop: 14 }}>🏅 Otros deportes</h3>
        <div className="small">{(p.sports ?? []).length ? (p.sports ?? []).map((id) => { const sp = sportById(p, id); return `${sp.icon} ${sp.name}` }).join(' · ') : <span className="sub">Ninguno. Cada deporte que añadas trae su propia clase de héroe.</span>}</div>
        <details className="mt">
          <summary className="sub small">Añadir o quitar deportes</summary>
          <div className="mt"><SportsPicker p={p} onChange={(v) => save(v)} /></div>
        </details>
        <h3 style={{ marginTop: 14 }}>🩹 Lesiones</h3>
        <InjuryChips selected={p.injuries ?? legacyInjuries(p.sensitiveJoints)} onChange={(ids) => save({ injuries: ids, sensitiveJoints: [] })} />
        <StartDay />
        <details className="mt">
          <summary className="sub small">🚫 Ejercicios vetados ({p.bannedExercises.length}) — toca para editar</summary>
          <div className="col mt">
            {EXERCISES.filter((e) => e.kind === 'fuerza').map((e) => (
              <label key={e.id} className="row small"><input type="checkbox" style={{ width: 'auto' }} checked={p.bannedExercises.includes(e.id)} onChange={() => save({ bannedExercises: toggle(p.bannedExercises, e.id) })} /> {e.name}</label>
            ))}
          </div>
        </details>
      </Win>
      <HouseholdPanel />
      <BackupPanel />
      <Win title="🚪 Sesión">
        <div className="sub small">Para pasar la app a otra persona o empezar de cero. Se pide confirmación dos veces.</div>
        <button className="btn warn block mt" onClick={() => setReset(true)}>Cerrar sesión y reiniciar la app</button>
      </Win>
      {reset && <ResetFlow onClose={() => setReset(false)} />}
    </>
  )
}
