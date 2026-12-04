import type { Profile } from '../types'
import { LEVELS, STYLES } from '../engine/recipes'
import { DEFAULT_STYLES } from '../engine/mealplan'

// Estilos de cocina y nivel (formulario inicial y ajustes)
export function CookPrefs({ p, onChange }: { p: Pick<Profile, 'cookStyles' | 'cookLevel'>; onChange: (v: Partial<Profile>) => void }) {
  const styles = p.cookStyles?.length ? p.cookStyles : DEFAULT_STYLES
  const level = p.cookLevel ?? 2
  const toggle = (id: (typeof STYLES)[number]['id']) => {
    const next = styles.includes(id) ? styles.filter((x) => x !== id) : [...styles, id]
    if (next.length) onChange({ cookStyles: next })
  }
  return (
    <div>
      <div className="sub small">¿Qué tipo de cocina te apetece para comidas y cenas? Puedes marcar varias.</div>
      <div className="col mt">
        {STYLES.map((s) => (
          <button key={s.id} className={`btn ${styles.includes(s.id) ? 'on' : 'ghost'}`} style={{ textAlign: 'left' }} onClick={() => toggle(s.id)}>
            {s.icon} {s.name}<div className="small" style={{ fontWeight: 400 }}>{s.desc}</div>
          </button>
        ))}
      </div>
      <div className="sub small mt">Tu nivel en la cocina</div>
      <div className="row mt" style={{ gap: 6 }}>
        {LEVELS.map((l) => (
          <button key={l.v} className={`btn sm grow ${level === l.v ? 'on' : 'ghost'}`} onClick={() => onChange({ cookLevel: l.v })}>{l.name}<div className="small" style={{ fontWeight: 400 }}>{l.desc}</div></button>
        ))}
      </div>
      <div className="sub small mt">Si de un estilo hay pocas recetas, el menú completa con las más parecidas para no repetir siempre lo mismo.</div>
    </div>
  )
}
