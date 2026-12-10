import { ACTIVITY_OPTS } from './Hero'
import { Select, DateInput } from '../Pickers'
import { useRef, useState } from 'react'
import { Win } from '../ui'
import { TrainingStylePicker } from './TrainingStyle'
import { db, importAll } from '../db'
import { BACKUP_NAME, backupSupported, linkBackupFolder } from '../backup'
import { InjuryList } from './Injuries'
import { SportsPicker } from './Sports'
import { CookPrefs } from './CookPrefs'
import { InstallButton } from '../install'
import { AvatarPicker } from './Avatar'
import { MemberForm } from './Household'
import { memberDiet, memberKcal } from '../engine/household'
import { Sprite } from '../sprites'
import type { Member } from '../types'
import { addDays, ageFrom, mondayOf, today } from '../engine/dates'
import { targets } from '../engine/nutrition'
import type { Profile } from '../types'

// Formulario inicial en 4 pasos: sirve para cualquier persona que instale la app.
const DOW = [[1, 'L'], [2, 'M'], [3, 'X'], [4, 'J'], [5, 'V'], [6, 'S'], [0, 'D']] as const
const STEPS = ['Tu personaje', 'Objetivo y dieta', 'Entrenamiento', 'Tu grupo', 'Cocina y botín']
const LAST = STEPS.length - 1

const OFFSET = { nuevo: 0, reinicio: 0, activo: 4 } as const

export function Onboarding() {
  const [step, setStep] = useState(0)
  const [p, setP] = useState<Profile>({
    id: 'me', name: '', sex: 'h', birthDate: '', heightCm: 0, startWeightKg: 0,
    activity: 1.375, dietMode: 'keto', goal: 'perder', trainingDays: [1, 3, 5],
    programStart: mondayOf(today()), sensitiveJoints: [], injuries: [], bannedExercises: [],
    diners: 1, batchCooking: true, dislikedFoods: [], rewardText: '', createdAt: today(), experience: 'reinicio', avatar: 'av-guerrero-h1', household: [], menuMode: 'solo',
  })
  const [dislikes, setDislikes] = useState('')
  const [folder, setFolder] = useState<'no' | 'ok' | 'err'>('no')
  const fileRef = useRef<HTMLInputElement>(null)
  const [badFile, setBadFile] = useState(false)
  const [group, setGroup] = useState<'?' | 'si' | 'no'>('?')
  const [editM, setEditM] = useState<Member | null>(null)
  const set = (patch: Partial<Profile>) => setP({ ...p, ...patch })
  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

  const age = p.birthDate ? ageFrom(p.birthDate) : 0
  const valid = [
    p.name.trim().length > 0 && age >= 16 && age <= 90 && p.heightCm >= 130 && p.heightCm <= 230 && p.startWeightKg >= 35 && p.startWeightKg <= 250,
    true,
    p.trainingDays.length >= 2,
    group !== '?',
    true,
  ]
  const errors = [
    !p.name.trim() ? 'Pon un nombre.' : age < 16 || age > 90 ? 'Revisa la fecha de nacimiento (de 16 a 90 años).' : p.heightCm < 130 || p.heightCm > 230 ? 'Revisa la altura en cm.' : p.startWeightKg < 35 || p.startWeightKg > 250 ? 'Revisa el peso en kg.' : '',
    '', p.trainingDays.length < 2 ? 'Elige al menos 2 días.' : '', group === '?' ? 'Elige Sí o No (puedes cambiarlo luego).' : '', '',
  ]

  const finish = async () => {
    const start = p.mealStart ?? today()
    // El día elegido es el inicio de todo: menú, entreno, jefe semanal y XP
    const final: Profile = { ...p, mealStart: start, createdAt: start, programStart: mondayOf(start), household: group === 'si' ? p.household : [], menuMode: group === 'si' ? p.menuMode : 'solo', name: p.name.trim(), dislikedFoods: dislikes.split(',').map((x) => x.trim()).filter(Boolean), weekOffset: OFFSET[p.experience ?? 'reinicio'] }
    await db.profile.put(final)
    try { localStorage.setItem('forja:lvl', '1') } catch {}
  }

  const t = valid[0] ? targets(p, []) : null

  return (
    <div className="app">
      <Win title="⚔️ Forja">
        <div className="sub small">Paso {step + 1} de {STEPS.length} · {STEPS[step]}</div>
        <div className="row mt" style={{ gap: 4 }}>{STEPS.map((_, i) => <div key={i} className="grow" style={{ height: 4, borderRadius: 2, background: i <= step ? 'var(--gold)' : '#3a4380' }} />)}</div>
      </Win>

      {step === 0 && <InstallButton compact />}

      {step === 0 && (
        <Win title="¿Ya tenías Forja?">
          <div className="sub small">Si tienes un archivo de copia (por ejemplo {BACKUP_NAME}), cárgalo y recuperas todo tu progreso.</div>
          <button className="btn ghost block mt" onClick={() => fileRef.current?.click()}>📂 Restaurar desde una copia</button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={async (e) => {
            const f = e.target.files?.[0]
            if (!f) return
            try { await importAll(JSON.parse(await f.text())) } catch { setBadFile(true) }
          }} />
          {badFile && <div className="danger small mt">Ese archivo no es una copia válida de Forja.</div>}
        </Win>
      )}

      {step === 0 && (
        <Win title="Crea tu personaje">
          <p className="small" style={{ marginTop: 0 }}>{p.sex === 'm' ? 'Una nueva heroína despierta…' : 'Un nuevo héroe despierta…'} Con estos datos se calculan tus calorías y tu programa.</p>
          <div className="sub small">Sexo (para la fórmula de metabolismo)</div>
          <div className="row mt">
            <button className={`btn grow ${p.sex === 'h' ? 'on' : 'ghost'}`} onClick={() => set({ sex: 'h' })}>Hombre</button>
            <button className={`btn grow ${p.sex === 'm' ? 'on' : 'ghost'}`} onClick={() => set({ sex: 'm' })}>Mujer</button>
          </div>
          <div className="mt" />
          <AvatarPicker sex={p.sex} value={p.avatar} onChange={(a) => set({ avatar: a })} />
          <label className="f mt">¿Qué día empiezas a seguir el menú?<DateInput title="Día de inicio del menú" value={p.mealStart ?? today()} min={today()} max={addDays(today(), 14)} onChange={(v) => set({ mealStart: v })} /></label>
          <div className="sub small">Si empiezas entre semana, el primer menú cubre solo los días que quedan. Después, los ciclos son de lunes a lunes.</div>
          <label className="f mt">Nombre<input value={p.name} placeholder="¿Cómo te llamas?" onChange={(e) => set({ name: e.target.value })} /></label>
          <div className="grid3 mt">
            <label className="f">Nacimiento<DateInput title="Fecha de nacimiento" value={p.birthDate} max={today()} startYear={1990} onChange={(v) => set({ birthDate: v })} /></label>
            <label className="f">Altura (cm)<input type="number" inputMode="numeric" value={p.heightCm || ''} placeholder="170" onChange={(e) => set({ heightCm: +e.target.value })} /></label>
            <label className="f">Peso (kg)<input type="number" inputMode="decimal" step="0.1" value={p.startWeightKg || ''} placeholder="80" onChange={(e) => set({ startWeightKg: +e.target.value.replace(',', '.') })} /></label>
          </div>
        </Win>
      )}

      {step === 1 && (
        <Win title="Objetivo y dieta">
          <div className="sub small">Objetivo principal</div>
          <div className="col mt">
            {([['perder', '🔥 Perder grasa', 'Déficit moderado (~20 %), protegiendo músculo'], ['mantener', '⚖️ Mantener y mejorar', 'Recomposición: mismo peso, más músculo'], ['ganar', '💪 Ganar músculo', 'Ligero superávit (~8 %)']] as const).map(([v, l, d]) => (
              <button key={v} className={`btn ${p.goal === v ? 'on' : 'ghost'}`} style={{ textAlign: 'left' }} onClick={() => set({ goal: v })}>{l}<div className="small" style={{ fontWeight: 400 }}>{d}</div></button>
            ))}
          </div>
          <div className="sub small mt">Tipo de dieta</div>
          <div className="col mt">
            {([['keto', '🥑 Keto', 'Máximo 30 g de carbohidratos netos al día'], ['lowcarb', '🥩 Low-carb', 'Hasta 90 g de carbohidratos al día'], ['normal', '🍽️ Equilibrada', '~40 % de carbohidratos']] as const).map(([v, l, d]) => (
              <button key={v} className={`btn ${p.dietMode === v ? 'on' : 'ghost'}`} style={{ textAlign: 'left' }} onClick={() => set({ dietMode: v })}>{l}<div className="small" style={{ fontWeight: 400 }}>{d}</div></button>
            ))}
          </div>
          <label className="f mt">Actividad fuera del gimnasio
            <Select title="Actividad fuera del gimnasio" value={p.activity} onChange={(v) => set({ activity: v })} options={ACTIVITY_OPTS} />
          </label>
          {p.dietMode === 'keto' && <div className="sub small mt">Si tienes diabetes, tomas medicación para la tensión o el azúcar, o estás embarazada o en lactancia, habla con tu médico antes de empezar keto.</div>}
        </Win>
      )}

      {step === 2 && (
        <Win title="Entrenamiento">
          <div className="sub small">Días que puedes ir al gimnasio</div>
          <div className="row mt">
            {DOW.map(([d, l]) => <button key={d} className={`btn sm grow ${p.trainingDays.includes(d) ? 'on' : 'ghost'}`} onClick={() => set({ trainingDays: toggle(p.trainingDays, d) })}>{l}</button>)}
          </div>
          <div className="sub small mt">Con 5 días: 3 de fuerza y 2 de cardio. Con 3 o menos: todos de fuerza.</div>
          <div className="sub small mt">Tipo de entreno</div>
          <TrainingStylePicker value={p.trainingStyle} onChange={(v) => set({ trainingStyle: v })} />
          <div className="sub small mt">Tu punto de partida</div>
          <div className="col mt">
            {([['nuevo', '🌱 Nunca he entrenado con pesas', 'Empieza en la fase Despertar'], ['reinicio', '🔄 Entrené, pero llevo meses o años parado', 'Despertar: articulaciones primero'], ['activo', '🏋️ Entreno con regularidad ahora', 'Salta directo a la fase Cimientos']] as const).map(([v, l, d]) => (
              <button key={v} className={`btn ${p.experience === v ? 'on' : 'ghost'}`} style={{ textAlign: 'left' }} onClick={() => set({ experience: v })}>{l}<div className="small" style={{ fontWeight: 400 }}>{d}</div></button>
            ))}
          </div>
          <div className="sub small mt" style={{ marginBottom: 8 }}>¿Alguna lesión o zona tocada? Marca las que tengas. El programa usará variantes más amables. Luego solo verás las que marques.</div>
          <InjuryList selected={p.injuries ?? []} onToggle={(id) => set({ injuries: toggle(p.injuries ?? [], id) })} />
          <div className="sub small mt" style={{ marginBottom: 8 }}>¿Haces otros deportes además del gimnasio? Cada uno desbloquea su propia clase de héroe. Opcional: puedes añadirlos más adelante.</div>
          <SportsPicker p={p} onChange={(v) => set(v)} />
        </Win>
      )}

      {step === 3 && (
        <Win title="🛡️ Tu grupo">
          <p className="small" style={{ marginTop: 0 }}>¿Cocinas para más personas? Serán los NPCs de tu grupo: solo cuentan para la comida (raciones, guarniciones y compra). El entreno, el XP y los informes son solo tuyos.</p>
          <div className="row">
            <button className={`btn grow ${group === 'si' ? 'on' : 'ghost'}`} onClick={() => setGroup('si')}>Sí, añadir</button>
            <button className={`btn grow ${group === 'no' ? 'on' : 'ghost'}`} onClick={() => setGroup('no')}>No, solo para mí</button>
          </div>
          <div className="sub small mt">Puedes hacerlo ahora o más adelante en ⚙️ Ajustes → Hogar. Si añades gente después, las raciones y la compra se actualizan solas.</div>
          {group === 'si' && (
            <>
              <div className="mt">
                {(p.household ?? []).map((m) => (
                  <div key={m.id} className="item row" onClick={() => setEditM(m)} style={{ cursor: 'pointer' }}>
                    <Sprite name={m.avatar ?? 'av-monje-h2'} sex={m.sex} size={36} />
                    <div className="grow"><b className="small">{m.name}</b> <span className="sub small">· {m.relation} · {memberDiet(m)} · ~{memberKcal(m)} kcal</span></div>
                    <span className="sub">✎</span>
                  </div>
                ))}
              </div>
              <button className="btn sm ghost mt" onClick={() => setEditM({ id: String(Date.now()), name: '', relation: 'Hijo/a', birthDate: '', sex: 'h', weightKg: 0, heightCm: 0, sport: 'ocasional', diet: 'normal' })}>+ Añadir persona</button>
              {(p.household?.length ?? 0) > 0 && (
                <>
                  <div className="sub small mt">El menú empieza en…</div>
                  <div className="row mt">
                    <button className={`btn sm grow ${p.menuMode !== 'familia' ? 'on' : 'ghost'}`} onClick={() => set({ menuMode: 'solo' })}>👤 Solo yo</button>
                    <button className={`btn sm grow ${p.menuMode === 'familia' ? 'on' : 'ghost'}`} onClick={() => set({ menuMode: 'familia' })}>👥 Grupo</button>
                  </div>
                </>
              )}
            </>
          )}
          {editM && (
            <MemberForm m={editM} exists={(p.household ?? []).some((x) => x.id === editM.id)} onClose={() => setEditM(null)}
              onSave={(m) => { const list = p.household ?? []; set({ household: list.some((x) => x.id === m.id) ? list.map((x) => (x.id === m.id ? m : x)) : [...list, m] }); setEditM(null) }}
              onDelete={() => { set({ household: (p.household ?? []).filter((x) => x.id !== editM.id) }); setEditM(null) }} />
          )}
        </Win>
      )}

      {step === 4 && (
        <>
          <Win title="Cocina">
            <label className="row small"><input type="checkbox" style={{ width: 'auto' }} checked={p.batchCooking} onChange={(e) => set({ batchCooking: e.target.checked })} /> Cocinar por lotes (un día cocinas para 2-3)</label>
            <label className="f mt">Alimentos que no tomas<input value={dislikes} placeholder="anchoa, salmón…" onChange={(e) => setDislikes(e.target.value)} /></label>
            <div className="sub small mt">Separa los alimentos con comas. Las recetas que los lleven no aparecerán. Si es una alergia, revisa siempre las etiquetas.</div>
            <div className="mt"><CookPrefs p={p} onChange={set} /></div>

          </Win>
          {backupSupported() && (
            <Win title="💾 Copia automática (recomendado)">
              <div className="sub small">Elige una carpeta del móvil (por ejemplo "Forja" en Documentos). La app creará {BACKUP_NAME} y lo actualizará sola. Si un día se borran los datos del navegador, lo recuperas desde ahí.</div>
              {folder === 'ok'
                ? <div className="ok small mt">✔ Carpeta elegida. Se guardará automáticamente.</div>
                : <button className="btn block mt" onClick={async () => { try { setFolder((await linkBackupFolder()) ? 'ok' : 'err') } catch (e: any) { if (e?.name !== 'AbortError') setFolder('err') } }}>📁 Elegir carpeta</button>}
              {folder === 'err' && <div className="danger small mt">No se pudo crear el archivo. Podrás activarlo luego en ⚙️ Ajustes.</div>}
            </Win>
          )}
          <Win title="🎁 Botín del jefe">
            <label className="f">Premio real cuando derrotes al jefe del viernes (opcional)<input placeholder="Cena fuera, un capricho…" value={p.rewardText} onChange={(e) => set({ rewardText: e.target.value })} /></label>
          </Win>
          {t && (
            <Win title="📜 Tu hoja de ruta">
              <div className="grid4 mono center">
                <div><b className="gold">{t.kcal}</b><div className="sub small">kcal</div></div>
                <div><b>{t.protein}</b><div className="sub small">prot g</div></div>
                <div><b>{t.fat}</b><div className="sub small">grasa g</div></div>
                <div><b>≤{t.carbLimit}</b><div className="sub small">HC</div></div>
              </div>
              <div className="sub small mt">{p.name}, {age} años · {p.trainingDays.length} días/semana · empiezas en {p.experience === 'activo' ? 'Cimientos' : 'Despertar'}. Todo se puede cambiar luego en ⚙️ Ajustes.</div>
            </Win>
          )}
        </>
      )}

      {errors[step] && <div className="small danger center" style={{ marginBottom: 8 }}>{errors[step]}</div>}
      <div className="row">
        {step > 0 && <button className="btn ghost grow" onClick={() => setStep(step - 1)}>◀ Atrás</button>}
        {step < LAST
          ? <button className="btn gold grow" disabled={!valid[step]} onClick={() => setStep(step + 1)}>Siguiente ▶</button>
          : <button className="btn gold grow" onClick={finish}>⚔️ Comenzar la aventura</button>}
      </div>
    </div>
  )
}
