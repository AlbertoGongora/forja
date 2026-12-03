import { useState } from 'react'
import { Win } from '../ui'
import { db } from '../db'
import { mondayOf, today } from '../engine/dates'
import type { Profile } from '../types'

export function Onboarding() {
  const [p, setP] = useState<Profile>({
    id: 'me', name: 'Alberto', sex: 'h', birthDate: '1988-01-01', heightCm: 168, startWeightKg: 104,
    activity: 1.375, dietMode: 'keto', goal: 'perder', trainingDays: [1, 2, 3, 4, 5],
    programStart: mondayOf(today()), sensitiveJoints: ['hombro', 'rodilla', 'espalda'], bannedExercises: [],
    diners: 1, batchCooking: true, dislikedFoods: ['anchoa'], rewardText: '', createdAt: today(),
  })
  const set = (patch: Partial<Profile>) => setP({ ...p, ...patch })
  return (
    <div className="app">
      <Win title="⚔️ Forja">
        <p style={{ marginTop: 0 }}>Un nuevo héroe despierta tras un largo letargo…</p>
        <p className="sub small">Revisa tus datos. Todo se puede cambiar después en Héroe → Ajustes.</p>
        <div className="grid2">
          <label className="f">Nombre<input value={p.name} onChange={(e) => set({ name: e.target.value })} /></label>
          <label className="f">Fecha de nacimiento<input type="date" value={p.birthDate} onChange={(e) => set({ birthDate: e.target.value })} /></label>
          <label className="f">Altura cm<input type="number" value={p.heightCm} onChange={(e) => set({ heightCm: +e.target.value })} /></label>
          <label className="f">Peso actual kg<input type="number" step="0.1" value={p.startWeightKg} onChange={(e) => set({ startWeightKg: +e.target.value })} /></label>
        </div>
        <label className="f mt">🎁 Premio real cuando derrotes al jefe del viernes (opcional)<input placeholder="Ej.: cena fuera, sobre de Magic…" value={p.rewardText} onChange={(e) => set({ rewardText: e.target.value })} /></label>
        <div className="sub small mt">
          Precargado: lunes a viernes, keto, objetivo perder grasa, hombro/rodilla/espalda sensibles, cocina por lotes, sin anchoas.
        </div>
        <button className="btn gold block mt" onClick={async () => {
          await db.profile.put(p)
          try { localStorage.setItem('forja:lvl', '1') } catch {}
        }}>Comenzar la aventura</button>
      </Win>
    </div>
  )
}
