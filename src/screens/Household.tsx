import { today } from '../engine/dates'
import { Select, DateInput, type Opt } from '../Pickers'
import { useState } from 'react'
import { useApp } from '../store'
import { Win } from '../ui'
import { db } from '../db'
import { ageFrom } from '../engine/dates'
import { isMinor, memberDiet, portions } from '../engine/household'
import type { Member, SportLevel } from '../types'
import { Sprite } from '../sprites'
import { AvatarPicker } from './Avatar'

const SPORTS: [SportLevel, string][] = [['ninguno', 'Nada'], ['ocasional', 'Ocasional (1-2 días)'], ['regular', 'Regular (3-4 días)'], ['competicion', 'Competición / 5+ días']]
const CATS = ['Fútbol / deporte de equipo', 'Natación', 'Running / ciclismo', 'Artes marciales / combate', 'Gimnasio / fuerza', 'Danza / gimnasia', 'Otro']

export function HouseholdPanel() {
  const { profile: p, t, checkpoint } = useApp()
  const [edit, setEdit] = useState<Member | null>(null)
  const members = p.household ?? []
  const pors = portions(p, t)
  const save = async (list: Member[]) => { await db.profile.update('me', { household: list }); checkpoint() }

  return (
    <Win title="👨‍👩‍👧‍👦 Hogar">
      <div className="sub small">Añade a quien come contigo. Todos comen el mismo plato; a quien no hace keto se le suma una guarnición de hidratos. Los menores de 18 años siempre llevan dieta normal.</div>
      <div className="mt">
        {members.map((m) => {
          const por = pors.find((x) => x.member.id === m.id)
          return (
            <div key={m.id} className="item row between" onClick={() => setEdit(m)} style={{ cursor: 'pointer' }}>
              <Sprite name={m.avatar ?? 'av-monje-h2'} sex={m.sex} size={36} />
              <div className="grow">
                <b className="small">{m.name}</b> <span className="sub small">· {m.relation} · {ageFrom(m.birthDate)} años · {memberDiet(m)}</span>
                <div className="sub small mono">~{por?.kcal} kcal/día · ración ×{por?.plate.toString().replace('.', ',')}{por && por.sideCarbsDay > 0 ? ` + ${por.sideCarbsDay} g HC` : ''}</div>
                {m.dislikes?.length ? <div className="sub small">No come: {m.dislikes.join(', ')}</div> : null}
              </div>
              <span className="sub">✎</span>
            </div>
          )
        })}
      </div>
      <button className="btn sm ghost mt" onClick={() => setEdit({ id: String(Date.now()), name: '', relation: 'Hijo/a', birthDate: '', sex: 'h', weightKg: 0, heightCm: 0, sport: 'ocasional', diet: 'normal' })}>+ Añadir persona</button>
      {members.length > 0 && (
        <>
          <div className="sub small mt">Menú por defecto</div>
          <div className="row mt">
            <button className={`btn sm grow ${(p.menuMode ?? 'solo') === 'solo' ? 'on' : 'ghost'}`} onClick={() => db.profile.update('me', { menuMode: 'solo' })}>👤 Solo yo</button>
            <button className={`btn sm grow ${p.menuMode === 'familia' ? 'on' : 'ghost'}`} onClick={() => db.profile.update('me', { menuMode: 'familia' })}>👥 Grupo</button>
          </div>
          <div className="sub small mt">En Comida y en la lista de la compra puedes cambiar entre los dos en cualquier momento.</div>
        </>
      )}
      {edit && (
        <MemberForm
          m={edit}
          exists={members.some((x) => x.id === edit.id)}
          onClose={() => setEdit(null)}
          onSave={async (m) => { await save(members.some((x) => x.id === m.id) ? members.map((x) => (x.id === m.id ? m : x)) : [...members, m]); setEdit(null) }}
          onDelete={async () => { await save(members.filter((x) => x.id !== edit.id)); setEdit(null) }}
        />
      )}
    </Win>
  )
}

export function MemberForm({ m: init, exists, onClose, onSave, onDelete }: { m: Member; exists: boolean; onClose: () => void; onSave: (m: Member) => void; onDelete: () => void }) {
  const [m, setM] = useState(init)
  const [confirmDel, setConfirmDel] = useState(false)
  const [dis, setDis] = useState((init.dislikes ?? []).join(', '))
  const set = (patch: Partial<Member>) => setM({ ...m, ...patch })
  const age = m.birthDate ? ageFrom(m.birthDate) : -1
  const minor = m.birthDate ? isMinor(m) : false
  const valid = m.name.trim() && age >= 1 && age <= 100 && m.weightKg >= 8 && m.weightKg <= 250 && m.heightCm >= 70 && m.heightCm <= 230
  return (
    <div className="overlay" onClick={onClose} style={{ alignItems: 'flex-start', overflowY: 'auto' }}>
      <div className="win" onClick={(e) => e.stopPropagation()} style={{ marginTop: 20 }}>
        <div className="win-head"><h2>{exists ? 'Editar persona' : 'Nueva persona'}</h2><button className="btn sm ghost" onClick={onClose}>✕</button></div>
        <div className="grid2">
          <label className="f">Nombre<input value={m.name} onChange={(e) => set({ name: e.target.value })} /></label>
          <label className="f">Relación
            <Select title="Relación" value={m.relation} onChange={(v) => set({ relation: v })} options={['Pareja', 'Hijo/a', 'Padre/madre', 'Otro'].map((r) => ({ value: r, label: r }))} />
          </label>
          <label className="f">Nacimiento<DateInput title="Fecha de nacimiento" value={m.birthDate} max={today()} startYear={2010} onChange={(v) => set({ birthDate: v })} /></label>
          <label className="f">Sexo
            <Select title="Sexo" value={m.sex} onChange={(v) => set({ sex: v })} options={[{ value: 'h', label: 'Hombre / niño' }, { value: 'm', label: 'Mujer / niña' }] as Opt<Member['sex']>[]} />
          </label>
          <label className="f">Peso (kg)<input type="number" inputMode="decimal" value={m.weightKg || ''} onChange={(e) => set({ weightKg: +e.target.value.replace(',', '.') })} /></label>
          <label className="f">Altura (cm)<input type="number" inputMode="numeric" value={m.heightCm || ''} onChange={(e) => set({ heightCm: +e.target.value })} /></label>
        </div>
        <label className="f mt">Deporte
          <Select title="Deporte" value={m.sport} onChange={(v) => set({ sport: v })} options={SPORTS.map(([v, l]) => ({ value: v, label: l })) as Opt<SportLevel>[]} />
        </label>
        {m.sport !== 'ninguno' && (
          <label className="f mt">Tipo de deporte
            <Select title="Tipo de deporte" value={m.sportCat ?? ''} placeholder="—" onChange={(v) => set({ sportCat: v })} options={CATS.map((c) => ({ value: c, label: c }))} />
          </label>
        )}
        <div className="sub small mt">Dieta</div>
        {minor ? (
          <div className="small gold mt">Menor de 18 años: dieta normal. Come tu mismo plato con su guarnición de hidratos.</div>
        ) : (
          <div className="row mt">
            {(['keto', 'lowcarb', 'normal'] as const).map((d) => <button key={d} className={`btn sm grow ${m.diet === d ? 'on' : 'ghost'}`} onClick={() => set({ diet: d })}>{d === 'lowcarb' ? 'Low-carb' : d === 'keto' ? 'Keto' : 'Normal'}</button>)}
          </div>
        )}
        <label className="f mt">Lo que no come (separado por comas)<input value={dis} placeholder="champiñones, salmón…" onChange={(e) => setDis(e.target.value)} /></label>
        <div className="sub small">Solo cambia su ración: se le pone un sustituto equivalente y aparece en la compra.</div>
        <div className="sub small mt">Avatar (NPC)</div>
        <div className="mt"><AvatarPicker sex={m.sex} value={m.avatar ?? 'av-monje-h2'} onChange={(a) => set({ avatar: a })} /></div>
        <div className="sub small mt">Las raciones son una estimación para organizar la cocina, no una pauta médica.</div>
        <div className="row mt">
          {exists && (confirmDel
            ? <button className="btn warn grow" onClick={onDelete}>¿Seguro? Quitar</button>
            : <button className="btn ghost grow" onClick={() => setConfirmDel(true)}>Quitar</button>)}
          <button className="btn gold grow" disabled={!valid} onClick={() => onSave({ ...m, name: m.name.trim(), diet: minor ? 'normal' : m.diet, dislikes: dis.split(',').map((x) => x.trim()).filter(Boolean), avatar: m.avatar ?? 'av-monje-h2' })}>Guardar</button>
        </div>
      </div>
    </div>
  )
}
