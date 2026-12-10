import type { Profile } from '../types'

type Style = NonNullable<Profile['trainingStyle']>
const OPTS: [Style, string, string, boolean][] = [
  ['gimnasio', '🏋️ Gimnasio', 'Programa de fuerza con máquinas y pesos, articulaciones primero.', true],
  ['hibrido', '🔥 Híbrido', 'El mismo programa + un metcon corto (8-12 min) al final de 1-2 días de fuerza por semana.', true],
  ['cross', '⚡ Cross training', 'En construcción: WODs, escalado y habilidades.', false],
]

/** Tipo de entreno: Gimnasio por defecto (el programa tal cual) */
export function TrainingStylePicker({ value, onChange }: { value?: Style; onChange: (v: Style) => void }) {
  const cur = value ?? 'gimnasio'
  return (
    <div className="col mt">
      {OPTS.map(([k, label, desc, enabled]) => (
        <button key={k} type="button" disabled={!enabled} className={`btn ${cur === k ? 'on' : 'ghost'}`} style={{ textAlign: 'left', fontWeight: 400, opacity: enabled ? 1 : 0.5 }} onClick={() => enabled && onChange(k)}>
          <b>{label}</b>
          <div className="small sub">{desc}</div>
        </button>
      ))}
    </div>
  )
}
