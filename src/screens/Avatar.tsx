import { useState } from 'react'
import { DEFAULT_AVATAR, HERO_CLASSES, HERO_VARIANTS, Sprite } from '../sprites'

// Selector de avatar: clase + variante (piel, pelo y colores)
export function AvatarPicker({ value, onChange, sex = 'h' }: { value?: string; onChange: (id: string) => void; sex?: 'h' | 'm' }) {
  const cur = value ?? DEFAULT_AVATAR
  const [cls, setCls] = useState(cur.split('-')[1] ?? 'guerrero')
  return (
    <div>
      <div className="row" style={{ gap: 12, alignItems: 'center' }}>
        <div style={{ background: 'linear-gradient(180deg,#24407a,#2f5a34)', border: '1px solid #8f97d6', borderRadius: 6, padding: 6 }}>
          <Sprite name={cur} sex={sex} size={72} />
        </div>
        <div className="row wrap grow" style={{ gap: 8 }}>
          {HERO_CLASSES.map(([id, male, female]) => (
            <button key={id} className={`btn sm ${cls === id ? 'on' : 'ghost'}`} style={{ fontWeight: 500 }} onClick={() => { setCls(id); onChange(`av-${id}-${cur.split('-')[2] ?? 'h1'}`) }}>{sex === 'm' ? female : male}</button>
          ))}
        </div>
      </div>
      <div className="row mt" style={{ gap: 4, justifyContent: 'space-between' }}>
        {HERO_VARIANTS.map((v) => {
          const id = `av-${cls}-${v}`
          return (
            <button key={v} aria-label={`Variante ${v}`} onClick={() => onChange(id)}
              style={{ background: '#050a2e', border: `2px solid ${id === cur ? 'var(--gold)' : '#5d66a8'}`, borderRadius: 6, padding: 2, cursor: 'pointer' }}>
              <Sprite name={id} sex={sex} size={40} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
