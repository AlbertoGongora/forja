import { useEffect, useState, Fragment } from 'react'
import { useApp } from '../store'
import { Bar, Win, ensurePlan, logMeal, SLOT_ICON, KIND_ICON } from '../ui'
import { dayLong, today, fmt, parse } from '../engine/dates'
import { dayType, planSession, phaseFor, weekNumber } from '../engine/program'
import { REC, mealMacros } from '../engine/recipes'
import { db } from '../db'
import type { PlannedMeal } from '../types'
import { RARITY_ICON } from '../engine/encounters'
import { reconnectBackup } from '../backup'
import { LastWeekCard } from './Report'
import { NewChapterCard } from './Story'
import { ActivityPanel } from './Sports'
import { ReplaceMeal } from './ReplaceMeal'
import { ExtrasPanel } from './Extras'
import { EAT_BACK } from '../engine/sports'
import { BossBattle } from './Battle'
import { className } from '../engine/battle'
import { InstallButton } from '../install'
import { DEFAULT_AVATAR, Sprite } from '../sprites'

export function Today({ go }: { go: (tab: string, date?: string) => void }) {
  const { profile: p, game, sessions, plans, meals, t, body, toast, backup, refreshBackup, checkpoint, fights, activities } = useApp()
  const [battle, setBattle] = useState(false)
  const [replace, setReplace] = useState<PlannedMeal | null>(null)
  const d = today()
  const bonusKcal = Math.round(activities.filter((l) => l.date === d).reduce((a, l) => a + l.kcal, 0) * EAT_BACK)
  const dt = dayType(p, d)
  const saved = sessions.find((s) => s.date === d)
  const planned = saved ?? planSession(p, d, sessions)
  const week = weekNumber(p, d)
  const ph = phaseFor(week)
  const plan = plans.find((x) => x.days.some((y) => y.date === d))
  const menu = plan?.days.find((y) => y.date === d)
  const diet = game.dietDays[d]
  const weighed = body.find((b) => b.date === d)?.weightKg
  const [w, setW] = useState('')
  const [edit, setEdit] = useState<PlannedMeal | null>(null)

  useEffect(() => { if (!plan) ensurePlan(p, t, plans, d) }, [plan])

  const trainHp = dt.type === 'descanso' ? 1 : saved?.status === 'hecha' ? 1 : 0
  const lvlPct = game.xp - game.prevXp
  const lvlMax = game.nextXp - game.prevXp

  const daysSince = backup.last ? Math.floor((Date.now() - new Date(backup.last).getTime()) / 86400000) : 999
  const created = p.createdAt ? Math.floor((Date.now() - new Date(p.createdAt).getTime()) / 86400000) : 0

  return (
    <>
      {backup.status === 'needs-permission' && (
        <button className="btn gold block" style={{ marginBottom: 12 }} onClick={async () => {
          const ok = await reconnectBackup(); await refreshBackup(); toast(ok ? '📁 Copia reconectada y guardada' : 'No se pudo reconectar')
        }}>📁 Toca para reconectar tu copia automática</button>
      )}
      {(backup.status === 'none' || backup.status === 'unsupported') && daysSince >= 7 && created >= 3 && (
        <button className="btn ghost block" style={{ marginBottom: 12 }} onClick={() => go('heroe', 'ajustes')}>
          💾 {backup.status === 'none' ? 'Activa la copia automática en una carpeta' : `Hace ${daysSince >= 999 ? 'mucho' : daysSince + ' días'} que no guardas copia`} →
        </button>
      )}
      <Win>
        <div className="row between">
          <Sprite name={p.avatar ?? DEFAULT_AVATAR} size={52} />
          <div className="grow">
            <div style={{ fontSize: 18, fontWeight: 800 }}>{p.name}</div>
            <div className="sub">{game.title} · {className(p)}</div>
          </div>
          <div className="center row" style={{ gap: 10 }}>
            <div>
            <div className="mono gold" style={{ fontSize: 26, fontWeight: 800, lineHeight: 1 }}>Nv {game.level}</div>
            <div className="sub small">🔥 racha {game.streak}</div>
            </div>
            <button className="btn sm ghost" aria-label="Ajustes" onClick={() => go('heroe', 'ajustes')} style={{ fontSize: 18, padding: '6px 9px' }}>⚙️</button>
          </div>
        </div>
        <Bar kind="hp" value={trainHp} max={1} label="HP · Entreno de hoy" right={dt.type === 'descanso' ? 'descanso' : saved?.status === 'hecha' ? 'hecho' : 'pendiente'} />
        <Bar kind="mp" value={diet?.protein ?? 0} max={t.protein} label="MP · Proteína" right={`${Math.round(diet?.protein ?? 0)}/${t.protein} g`} />
        <Bar kind="xp" value={lvlPct} max={lvlMax} label="EXP" right={`${lvlPct}/${lvlMax}`} />
      </Win>

      <InstallButton compact />
      <LastWeekCard />
      <NewChapterCard />

      <Win title="⚔️ Encuentro de hoy" right={<span className="mono small">{game.encounter.defeated}/{game.encounter.enemies.length}</span>}>
        {game.encounter.cleared && <div className="pill gold" style={{ marginBottom: 8 }}>✨ ¡Campo limpio! +50 XP</div>}
        <div className="battle">
          {game.encounter.enemies.map((e) => (
            <div key={e.id} className={`foe ${e.defeated ? 'dead' : ''}`}>
              <div className="foe-sprite"><Sprite name={e.name} size={52} dead={e.defeated} /></div>
              <div className="foe-name">{e.name}</div>
              <div className="foe-task">{e.defeated ? '✔ derrotado' : e.task}</div>
            </div>
          ))}
        </div>
      </Win>

      <Win title={`${game.boss.icon} ${game.boss.isFriday ? '¡JEFE FINAL!' : 'Jefe del viernes'}`} right={game.boss.defeated ? <span className="pill ok">DERROTADO {game.boss.rarity && RARITY_ICON[game.boss.rarity]}</span> : null}>
        <div className={`boss-stage ${game.boss.defeated ? 'dead' : ''}`}>
          <div className="boss-sprite"><Sprite name={game.boss.name} size={128} dead={game.boss.defeated} /></div>
          {game.boss.defeated && game.boss.rarity && <div className="boss-loot">{RARITY_ICON[game.boss.rarity]}</div>}
        </div>
        <div style={{ fontWeight: 700, textAlign: 'center' }}>{game.boss.name}</div>
        <Bar kind="boss" value={game.boss.maxHp - game.boss.dmg} max={game.boss.maxHp} label="HP del jefe" right={`${game.boss.maxHp - game.boss.dmg}/${game.boss.maxHp}`} />
        {game.boss.days.length === 0 && <div className="sub small mt">Todavía no cuenta ninguna semana: tu primer jefe llega la próxima semana.</div>}
        {game.boss.days.length > 0 && game.boss.days.length < 5 && <div className="sub small mt">Esta semana cuentan solo los {game.boss.days.length} días desde tu inicio, así que el reto es proporcional.</div>}
        <div className="row mt small mono">
          {game.boss.days.map((d) => (
            <div key={d.date} className="grow center" style={{ border: '1px solid #5d66a8', borderRadius: 5, padding: '3px 0', background: d.cleared ? '#0f3b2a' : 'transparent' }}>
              {['D', 'L', 'M', 'X', 'J', 'V', 'S'][parse(d.date).getDay()]}<br />{d.defeated}/{d.enemies.length}
            </div>
          ))}
        </div>
        <div className="sub small mt">
          Cada enemigo derrotado de lunes a viernes le quita 10 HP. Si el viernes llevas un 80 % o más, cae.
          Botín: 🥉 80 % · 🥈 90 % · 🥇 100 % + trofeo{p.rewardText ? <> + <span className="gold">{p.rewardText}</span></> : ''}.
        </div>
        {game.boss.defeated && !fights[game.boss.weekStart] && (
          <button className="btn gold block mt" onClick={() => setBattle(true)}>⚔️ ¡Asestar el golpe final!</button>
        )}
        {game.boss.defeated && fights[game.boss.weekStart] && (
          <div className="small gold mt center">Derrotado con <b>{fights[game.boss.weekStart].action}</b> · {fights[game.boss.weekStart].dmg} de daño</div>
        )}
        {game.boss.defeated && p.rewardText && fights[game.boss.weekStart] && <div className="pill gold mt">🎁 Has ganado tu premio: {p.rewardText}</div>}
      </Win>

      <Win title={`${KIND_ICON[dt.type]} Misión de hoy`} right={<span className="sub small">{dayLong(d)} {fmt(d)}</span>}>
        {!planned ? (
          <div className="sub">Día de descanso. Recuperar también es entrenar. Un paseo suave suma.</div>
        ) : (
          <>
            <div style={{ fontWeight: 700 }}>{planned.title}</div>
            <div className="sub small">Semana {week} · Fase <span className="gold">{ph.name}</span> — {ph.desc}</div>
            <div className="mt small">
              {planned.blocks.filter((b) => b.kind !== 'movilidad').map((b, i) => (
                <div key={i} className="cursor">{b.kind === 'fuerza' ? `${b.targetSets}×${b.repMin}-${b.repMax}` : b.kind === 'metcon' ? `${b.format} ${b.minutes} min` : `${b.targetMin} min`} · {b.exerciseId.replace(/-/g, ' ')}</div>
              ))}
            </div>
            <button className={`btn block mt ${saved?.status === 'hecha' ? 'on' : 'gold'}`} onClick={() => go('entreno', d)}>
              {saved?.status === 'hecha' ? '✔ Completada — ver' : saved ? 'Continuar sesión' : '⚔️ Empezar misión'}
            </button>
          </>
        )}
      </Win>

      <ActivityPanel date={d} compact />

      <Win title="🍖 Raciones de hoy" right={<span className="sub small mono">{Math.round(diet?.kcal ?? 0)}/{t.kcal + bonusKcal} kcal · {Math.round(diet?.carbs ?? 0)}/{t.carbLimit} g HC</span>}>
        {!menu && <div className="sub">{p.mealStart && d < p.mealStart ? `Tu menú empieza el ${p.mealStart.split('-').reverse().join('/')}.` : 'Preparando el menú…'}</div>}
        {menu?.meals.map((m) => {
          const r = REC[m.recipeId]
          const mac = mealMacros(m)
          const log = meals.find((x) => x.id === `${d}|${m.slot}`)
          return (
            <div className="item" key={m.slot + m.recipeId}>
              <div className="row between">
                <div className="grow">
                  <div className="small sub">{SLOT_ICON[m.slot]} {m.slot}{m.batchLabel ? ` · ${m.batchLabel}` : ''}{m.cookToday && m.batchLabel ? ' · 🔪 cocinar hoy' : ''}</div>
                  <div style={{ fontWeight: 600 }}>{r.name}</div>
                  <div className="sub small mono">{[`${mac.kcal} kcal`, `P${mac.protein}`, `G${mac.fat}`, `HC${mac.netCarbs}`].map((x, i) => <Fragment key={i}>{i ? ' · ' : ''}<span className="nw">{x}</span></Fragment>)}</div>
                </div>
                {log ? (
                  <button className="btn sm ghost" onClick={() => db.meals.delete(log.id!)}>{log.status === 'comido' ? '✔' : log.status === 'cambiado' ? '↺' : '✖'}</button>
                ) : (
                  <div className="row" style={{ gap: 6 }}>
                    <button className="btn sm on" style={{ padding: '6px 10px' }} onClick={async () => { await logMeal(d, m, 'comido'); toast('¡Ración consumida!'); checkpoint() }}>✔</button>
                    <button className="btn sm ghost" style={{ padding: '6px 10px' }} title="Cambiar plato" aria-label="Cambiar plato" onClick={() => setReplace(m)}>🔄</button>
                    <button className="btn sm ghost" style={{ padding: '6px 10px' }} title="Comí otra cosa" aria-label="Comí otra cosa" onClick={() => setEdit(m)}>↺</button>
                  </div>
                )}
              </div>
            </div>
          )
        })}
        <ExtrasPanel date={d} />
        <button className="btn ghost block sm mt" onClick={() => go('comida')}>Ver recetas y lista de la compra</button>
      </Win>

      <Win title="⚖️ Pesaje">
        {weighed ? (
          <div className="row between"><span className="mono">Hoy: <b className="gold">{weighed} kg</b></span><span className="sub small">Tendencia en Progreso</span></div>
        ) : (
          <div className="row">
            <input type="number" inputMode="decimal" step="0.1" placeholder="kg en ayunas" value={w} onChange={(e) => setW(e.target.value)} />
            <button className="btn gold" disabled={!w} onClick={async () => {
              const prev = await db.body.get(d)
              await db.body.put({ ...prev, date: d, weightKg: Number(w.replace(',', '.')) })
              setW('')
              checkpoint()
            }}>Guardar</button>
          </div>
        )}
      </Win>

      {battle && <BossBattle onClose={() => setBattle(false)} />}
      {replace && plan && <ReplaceMeal plan={plan} date={d} meal={replace} onClose={() => setReplace(null)} />}
      {edit && <SwapMeal meal={edit} date={d} onClose={() => { setEdit(null); checkpoint() }} />}
    </>
  )
}

function SwapMeal({ meal, date, onClose }: { meal: PlannedMeal; date: string; onClose: () => void }) {
  const mac = mealMacros(meal)
  const [v, setV] = useState({ kcal: String(mac.kcal), protein: String(mac.protein), netCarbs: String(mac.netCarbs) })
  return (
    <div className="overlay" onClick={onClose}>
      <div className="win" onClick={(e) => e.stopPropagation()}>
        <h2>↺ Comí otra cosa</h2>
        <div className="sub small">Pon una estimación. Cuenta para la racha igualmente.</div>
        <div className="grid3 mt">
          <label className="f">kcal<input type="number" inputMode="numeric" value={v.kcal} onChange={(e) => setV({ ...v, kcal: e.target.value })} /></label>
          <label className="f">Proteína g<input type="number" inputMode="numeric" value={v.protein} onChange={(e) => setV({ ...v, protein: e.target.value })} /></label>
          <label className="f">HC netos g<input type="number" inputMode="numeric" value={v.netCarbs} onChange={(e) => setV({ ...v, netCarbs: e.target.value })} /></label>
        </div>
        <div className="row mt">
          <button className="btn ghost grow" onClick={() => { logMeal(date, meal, 'saltado'); onClose() }}>No comí</button>
          <button className="btn gold grow" onClick={() => { logMeal(date, meal, 'cambiado', { kcal: +v.kcal, protein: +v.protein, netCarbs: +v.netCarbs }); onClose() }}>Guardar</button>
        </div>
      </div>
    </div>
  )
}
