import { useMemo, useState } from 'react'
import { db } from '../db'
import { useApp } from '../store'
import type { MealLog } from '../types'
import { extraById, extraMacros, qtyLabel, searchExtras, type ExtraItem } from '../engine/extras'

// Extras del día: bebidas, picoteo, lo que no estaba en el menú
export function ExtrasPanel({ date }: { date: string }) {
  const { meals, checkpoint } = useApp()
  const [open, setOpen] = useState(false)
  const list = meals.filter((m) => m.date === date && m.slot === 'extra').sort((a, b) => (a.id ?? '').localeCompare(b.id ?? ''))
  const kcal = list.reduce((a, m) => a + m.kcal, 0)
  const del = async (m: MealLog) => { if (m.id) { await db.meals.delete(m.id); checkpoint() } }
  return (
    <div className="mt">
      {list.length > 0 && (
        <div className="small">
          <div className="sub" style={{ marginBottom: 4 }}>🍿 Extras · {kcal} kcal</div>
          {list.map((m) => (
            <div key={m.id} className="row between" style={{ padding: '3px 0', borderBottom: '1px dashed #3a3f6a' }}>
              <span className="grow">{m.name}{m.units ? <span className="sub"> · {(() => { const e = m.extraId ? extraById(m.extraId) : null; return e ? qtyLabel(e, m.units) : '' })()}</span> : null}</span>
              <span className="mono sub">{m.kcal} kcal · HC{m.netCarbs}</span>
              <button className="btn sm ghost" style={{ padding: '2px 7px', marginLeft: 6 }} aria-label="Borrar extra" onClick={() => del(m)}>✕</button>
            </div>
          ))}
        </div>
      )}
      <button className="btn ghost block sm mt" onClick={() => setOpen(true)}>＋ Añadir extra (bebida, picoteo…)</button>
      {open && <ExtraForm date={date} onClose={() => setOpen(false)} />}
    </div>
  )
}

function ExtraForm({ date, onClose }: { date: string; onClose: () => void }) {
  const { meals, t, toast, checkpoint, activities } = useApp()
  const [q, setQ] = useState('')
  const [item, setItem] = useState<ExtraItem | null>(null)
  const [units, setUnits] = useState(1)
  const [free, setFree] = useState(false)
  const [fv, setFv] = useState({ name: '', kcal: '', netCarbs: '', protein: '', fat: '' })

  // Recientes: los últimos extras distintos que has registrado
  const recent = useMemo(() => {
    const seen = new Set<string>()
    const out: ExtraItem[] = []
    const ts = (m: MealLog) => Number((m.id ?? '').split('|')[2] ?? 0)
    for (const m of meals.filter((x) => x.slot === 'extra' && x.extraId).sort((a, b) => ts(b) - ts(a))) {
      if (seen.has(m.extraId!)) continue
      seen.add(m.extraId!)
      const e = extraById(m.extraId!)
      if (e) out.push(e)
      if (out.length >= 6) break
    }
    return out
  }, [meals])
  const results = searchExtras(q).slice(0, 30)

  const dayCarbs = meals.filter((m) => m.date === date && m.status !== 'saltado').reduce((a, m) => a + m.netCarbs, 0)
  const bonus = Math.round(activities.filter((l) => l.date === date).reduce((a, l) => a + l.kcal, 0) / 2)
  const mac = item ? extraMacros(item, units) : free ? { kcal: +fv.kcal || 0, protein: +fv.protein || 0, fat: +fv.fat || 0, netCarbs: +fv.netCarbs.replace(',', '.') || 0, grams: 0 } : null
  const after = mac ? Math.round((dayCarbs + mac.netCarbs) * 10) / 10 : dayCarbs
  const warn = mac && mac.netCarbs > 0 && after > t.carbLimit

  const save = async () => {
    if (!mac) return
    const name = item ? item.name : fv.name.trim() || 'Extra'
    const entry: MealLog = { id: `${date}|extra|${Date.now()}`, date, slot: 'extra', status: 'comido', name, extraId: item?.id, units: item ? units : undefined, kcal: mac.kcal, protein: mac.protein, fat: mac.fat, netCarbs: mac.netCarbs }
    await db.meals.put(entry)
    toast(`🍿 ${name} · ${mac.kcal} kcal`)
    checkpoint()
    onClose()
  }
  const step = item?.unit[2] === 1 ? 10 : 0.5

  return (
    <div className="overlay" onClick={onClose}>
      <div className="win" style={{ width: '100%', maxWidth: 480, maxHeight: '88vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <h2>🍿 Añadir extra</h2>
        {!item && !free && (
          <>
            <input autoFocus placeholder="Buscar: monster, cerveza, patatas, jamón…" value={q} onChange={(e) => setQ(e.target.value)} />
            {!q && recent.length > 0 && (
              <>
                <div className="sub small mt">Recientes</div>
                <div className="chips mt">{recent.map((e) => <button key={e.id} className="btn sm ghost" onClick={() => { setItem(e); setUnits(e.unit[2] === 1 ? 100 : 1) }}>{e.icon} {e.name}</button>)}</div>
              </>
            )}
            <div className="mt">
              {results.map((e) => (
                <button key={e.id} className="item" style={{ display: 'block', width: '100%', textAlign: 'left', background: 'none', border: 0, borderBottom: '1px dashed #3a3f6a', padding: '7px 2px', cursor: 'pointer' }} onClick={() => { setItem(e); setUnits(e.unit[2] === 1 ? 100 : 1) }}>
                  {e.icon} <b>{e.name}</b> <span className="sub small">· {extraMacros(e, e.unit[2] === 1 ? 100 : 1).kcal} kcal por {e.unit[2] === 1 ? '100 g' : e.unit[0]}</span>
                </button>
              ))}
              {!results.length && <div className="sub small">No está en la lista. Añádelo a mano 👇</div>}
            </div>
            <button className="btn ghost block mt" onClick={() => setFree(true)}>✍️ Escribirlo a mano (con la etiqueta)</button>
          </>
        )}

        {item && (
          <>
            <div style={{ fontWeight: 700 }}>{item.icon} {item.name}</div>
            <div className="row mt" style={{ gap: 8, alignItems: 'center' }}>
              <button className="btn" onClick={() => setUnits(Math.max(step, units - step))}>−</button>
              <div className="grow center mono">{qtyLabel(item, units)}</div>
              <button className="btn" onClick={() => setUnits(units + step)}>＋</button>
            </div>
          </>
        )}

        {free && !item && (
          <div className="col">
            <label className="f">Qué es<input autoFocus placeholder="Ej.: bocadillo de lomo" value={fv.name} onChange={(e) => setFv({ ...fv, name: e.target.value })} /></label>
            <div className="row" style={{ gap: 6 }}>
              <label className="f grow">kcal<input type="number" inputMode="decimal" value={fv.kcal} onChange={(e) => setFv({ ...fv, kcal: e.target.value })} /></label>
              <label className="f grow">Hidratos g<input type="number" inputMode="decimal" value={fv.netCarbs} onChange={(e) => setFv({ ...fv, netCarbs: e.target.value })} /></label>
            </div>
            <div className="row" style={{ gap: 6 }}>
              <label className="f grow">Proteína g<input type="number" inputMode="decimal" placeholder="opcional" value={fv.protein} onChange={(e) => setFv({ ...fv, protein: e.target.value })} /></label>
              <label className="f grow">Grasa g<input type="number" inputMode="decimal" placeholder="opcional" value={fv.fat} onChange={(e) => setFv({ ...fv, fat: e.target.value })} /></label>
            </div>
            <div className="sub small">Si no sabes los valores exactos, pon una estimación: mejor algo que nada.</div>
          </div>
        )}

        {mac && (item || fv.kcal) && (
          <div className="small mt">
            <b className="gold">{mac.kcal} kcal</b> · P{mac.protein} · G{mac.fat} · HC{mac.netCarbs}
            <div className="sub">Hidratos del día con esto: {after}/{t.carbLimit} g{bonus ? ` · hoy tienes +${bonus} kcal por actividad` : ''}</div>
            {warn && <div className="warn-text">⚠️ Con esto te pasas del límite de hidratos del día ({t.carbLimit} g). No pasa nada por un día: queda registrado y la semana se reajusta sola.</div>}
          </div>
        )}

        <div className="row mt" style={{ gap: 8 }}>
          <button className="btn ghost grow" onClick={() => (item || free ? (setItem(null), setFree(false)) : onClose())}>{item || free ? '◀ Volver' : 'Cancelar'}</button>
          {(item || free) && <button className="btn gold grow" disabled={!mac || (free && !fv.kcal)} onClick={save}>Guardar</button>}
        </div>
      </div>
    </div>
  )
}
