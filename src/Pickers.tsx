import { useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

// Desplegables y calendario propios de la app: la caja es la misma, la ventana que se abre es nuestra

export interface Opt<T> { value: T; label: string; desc?: string; group?: string; disabled?: boolean }

function Sheet({ title, onClose, children }: { title?: string; onClose: () => void; children: ReactNode }) {
  return createPortal(
    <div className="overlay" onClick={(e) => { e.stopPropagation(); onClose() }}>
      <div className="win sheet" style={{ maxHeight: '85vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        {title && <h2>{title}</h2>}
        {children}
        <button type="button" className="btn ghost block mt" onClick={onClose}>Cerrar</button>
      </div>
    </div>,
    document.body,
  )
}

export function Select<T extends string | number>({ value, options, onChange, title, placeholder = 'Elige…', className = '', style, ariaLabel }: {
  value: T | '' | undefined; options: Opt<T>[]; onChange: (v: T) => void; title?: string; placeholder?: string; className?: string; style?: CSSProperties; ariaLabel?: string
}) {
  const [open, setOpen] = useState(false)
  const cur = options.find((o) => o.value === value)
  const groups = [...new Set(options.map((o) => o.group ?? ''))]
  return (
    <>
      <button type="button" className={`selectbtn ${className}`} style={style} aria-label={ariaLabel ?? title} aria-haspopup="listbox"
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(true) }}>
        <span className={cur ? '' : 'sub'}>{cur?.label ?? placeholder}</span><span className="caret" aria-hidden="true">▾</span>
      </button>
      {open && (
        <Sheet title={title} onClose={() => setOpen(false)}>
          <div role="listbox">
            {groups.map((g) => (
              <div key={g}>
                {g && <div className="sub small" style={{ margin: '10px 0 2px' }}>{g}</div>}
                {options.filter((o) => (o.group ?? '') === g).map((o) => (
                  <button key={String(o.value)} type="button" role="option" aria-selected={o.value === value} disabled={o.disabled}
                    className={`btn block opt ${o.value === value ? 'on' : 'ghost'}`} onClick={() => { onChange(o.value); setOpen(false) }}>
                    <span>{o.value === value ? '✔ ' : ''}{o.label}</span>
                    {o.desc && <span className="small" style={{ display: 'block', fontWeight: 400, opacity: 0.85 }}>{o.desc}</span>}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </Sheet>
      )}
    </>
  )
}

// ===== Calendario =====
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const pad = (n: number) => String(n).padStart(2, '0')
const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`
const parts = (s: string) => { const [y, m, d] = s.split('-').map(Number); return { y, m: m - 1, d } }
const todayIso = () => { const t = new Date(); return iso(t.getFullYear(), t.getMonth(), t.getDate()) }

export function DateInput({ value, onChange, title, mondaysOnly, min, max, placeholder = 'dd/mm/aaaa', startYear }: {
  value: string; onChange: (v: string) => void; title?: string; mondaysOnly?: boolean; min?: string; max?: string; placeholder?: string; startYear?: number
}) {
  const [open, setOpen] = useState(false)
  const shown = value ? (() => { const p = parts(value); return `${pad(p.d)}/${pad(p.m + 1)}/${p.y}` })() : ''
  return (
    <>
      <button type="button" className="selectbtn" aria-label={title} onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(true) }}>
        <span className={shown ? 'mono' : 'sub'}>{shown || placeholder}</span><span className="caret" aria-hidden="true">📅</span>
      </button>
      {open && <Calendar value={value} title={title} mondaysOnly={mondaysOnly} min={min} max={max} startYear={startYear}
        onPick={(v) => { onChange(v); setOpen(false) }} onClose={() => setOpen(false)} />}
    </>
  )
}

function Calendar({ value, title, mondaysOnly, min, max, startYear, onPick, onClose }: {
  value: string; title?: string; mondaysOnly?: boolean; min?: string; max?: string; startYear?: number; onPick: (v: string) => void; onClose: () => void
}) {
  const base = value ? parts(value) : startYear ? { y: startYear, m: 0, d: 1 } : parts(todayIso())
  const [y, setY] = useState(base.y)
  const [m, setM] = useState(base.m)
  const [mode, setMode] = useState<'days' | 'months' | 'years'>('days')
  const [decade, setDecade] = useState(base.y - ((base.y - 1900) % 12))
  const tIso = todayIso()
  const out = (s: string) => (min && s < min) || (max && s > max)
  const shift = (n: number) => { const t = new Date(y, m + n, 1); setY(t.getFullYear()); setM(t.getMonth()) }

  const first = (new Date(y, m, 1).getDay() + 6) % 7 // lunes = 0
  const days = new Date(y, m + 1, 0).getDate()
  const cells: (number | null)[] = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]

  return (
    <Sheet title={title} onClose={onClose}>
      <div className="row between" style={{ alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <button type="button" className="btn sm ghost" aria-label="Anterior" onClick={() => (mode === 'days' ? shift(-1) : mode === 'months' ? setY(y - 1) : setDecade(decade - 12))}>◀</button>
        <button type="button" className="btn sm ghost grow" onClick={() => setMode(mode === 'days' ? 'months' : mode === 'months' ? 'years' : 'days')}>
          {mode === 'days' ? `${MONTHS[m]} ${y}` : mode === 'months' ? String(y) : `${decade}–${decade + 11}`} ▾
        </button>
        <button type="button" className="btn sm ghost" aria-label="Siguiente" onClick={() => (mode === 'days' ? shift(1) : mode === 'months' ? setY(y + 1) : setDecade(decade + 12))}>▶</button>
      </div>
      {mode === 'years' && (
        <div className="calgrid3">
          {Array.from({ length: 12 }, (_, i) => decade + i).map((yy) => (
            <button key={yy} type="button" className={`btn sm ${yy === y ? 'on' : 'ghost'}`} onClick={() => { setY(yy); setMode('months') }}>{yy}</button>
          ))}
        </div>
      )}
      {mode === 'months' && (
        <div className="calgrid3">
          {MONTHS.map((mn, i) => (
            <button key={mn} type="button" className={`btn sm ${i === m ? 'on' : 'ghost'}`} onClick={() => { setM(i); setMode('days') }}>{mn.slice(0, 3)}</button>
          ))}
        </div>
      )}
      {mode === 'days' && (
        <>
          <div className="calgrid sub small" style={{ marginBottom: 4 }}>{['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => <div key={d} className="center">{d}</div>)}</div>
          <div className="calgrid">
            {cells.map((d, i) => {
              if (!d) return <div key={i} />
              const s = iso(y, m, d)
              const off = out(s) || (mondaysOnly && i % 7 !== 0)
              return (
                <button key={i} type="button" disabled={!!off} className={`calday ${s === value ? 'sel' : ''} ${s === tIso ? 'today' : ''}`} onClick={() => onPick(s)}>{d}</button>
              )
            })}
          </div>
          {mondaysOnly && <div className="sub small mt">Solo lunes: el programa empieza siempre un lunes.</div>}
        </>
      )}
    </Sheet>
  )
}
