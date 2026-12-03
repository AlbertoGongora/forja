import { useState } from 'react'
import { INJ, INJURIES, ZONES } from '../engine/injuries'

// Lista completa agrupada por zona (formulario inicial y "añadir")
export function InjuryList({ selected, onToggle }: { selected: string[]; onToggle: (id: string) => void }) {
  return (
    <div>
      {ZONES.map((z) => (
        <div key={z} style={{ marginBottom: 10 }}>
          <div className="sub small" style={{ marginBottom: 4 }}>{z}</div>
          <div className="row wrap" style={{ gap: 6 }}>
            {INJURIES.filter((i) => i.zone === z).map((i) => (
              <button key={i.id} className={`btn sm ${selected.includes(i.id) ? 'warn' : 'ghost'}`} style={{ fontWeight: 500 }} onClick={() => onToggle(i.id)}>
                {selected.includes(i.id) ? '✓ ' : ''}{i.name}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

// Vista compacta: solo las marcadas + botón pequeño para añadir
export function InjuryChips({ selected, onChange }: { selected: string[]; onChange: (ids: string[]) => void }) {
  const [adding, setAdding] = useState(false)
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id])
  return (
    <div>
      {selected.length === 0 && <div className="sub small">Sin lesiones marcadas.</div>}
      {selected.map((id) => INJ[id] && (
        <div key={id} className="item">
          <div className="row between">
            <span className="small"><b>{INJ[id].name}</b> <span className="sub">· {INJ[id].zone}</span></span>
            <button className="btn sm ghost" style={{ padding: '2px 8px' }} aria-label={`Quitar ${INJ[id].name}`} onClick={() => toggle(id)}>✕</button>
          </div>
          <div className="sub small">{INJ[id].tip}</div>
        </div>
      ))}
      <button className="btn sm ghost mt" onClick={() => setAdding(true)}>+ Añadir lesión</button>
      {adding && (
        <div className="overlay" onClick={() => setAdding(false)} style={{ alignItems: 'flex-start', overflowY: 'auto' }}>
          <div className="win" onClick={(e) => e.stopPropagation()} style={{ marginTop: 20 }}>
            <div className="row between"><h2>Lesiones</h2><button className="btn sm gold" onClick={() => setAdding(false)}>Listo</button></div>
            <div className="sub small" style={{ marginBottom: 8 }}>Toca para marcar o desmarcar. El programa cambia ejercicios y cargas según lo que marques.</div>
            <InjuryList selected={selected} onToggle={toggle} />
            <div className="sub small">Es una guía de entrenamiento, no un tratamiento. Si tu fisio te indica otra cosa, manda el fisio (puedes vetar ejercicios a mano en Ajustes).</div>
          </div>
        </div>
      )}
    </div>
  )
}
