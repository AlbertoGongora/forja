import { Select } from '../Pickers'
import { useMemo, useState } from 'react'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Bar as RBar, Scatter, ComposedChart } from 'recharts'
import { useApp } from '../store'
import { Win } from '../ui'
import { fmt, mondayOf, today } from '../engine/dates'
import { weightTrend } from '../engine/nutrition'
import { bestE1rm, sessionVolume } from '../engine/program'
import { EX } from '../engine/exercises'
import { db } from '../db'
import { ReportHistory } from './Report'
import type { StrengthBlock } from '../types'

const axis = { stroke: '#a9b0e0', fontSize: 11 }
const tip = { contentStyle: { background: '#0b1352', border: '1px solid #e9ecff', borderRadius: 6, fontSize: 12 }, labelStyle: { color: '#ffd75e' } }

export function Progress() {
  const { profile: p, body, sessions, game } = useApp()
  const trend = weightTrend(body)
  const last = trend.at(-1)
  const first = trend[0]

  const doneStrength = sessions.filter((s) => s.status === 'hecha').sort((a, b) => a.date.localeCompare(b.date))
  const exIds = useMemo(() => [...new Set(doneStrength.flatMap((s) => s.blocks.filter((b) => b.kind === 'fuerza').map((b) => b.exerciseId)))], [sessions])
  const [ex, setEx] = useState<string>('')
  const exSel = ex || exIds[0]
  const exSeries = doneStrength.flatMap((s) => s.blocks.filter((b): b is StrengthBlock => b.kind === 'fuerza' && b.exerciseId === exSel).map((b) => ({
    date: fmt(s.date), e1rm: Math.round(bestE1rm(b) * 10) / 10, top: Math.max(0, ...b.sets.filter((x) => x.done).map((x) => x.weight)),
  }))).filter((x) => x.e1rm > 0)

  const vol: Record<string, number> = {}
  for (const s of doneStrength) vol[mondayOf(s.date)] = (vol[mondayOf(s.date)] ?? 0) + sessionVolume(s)
  const volData = Object.entries(vol).sort().map(([w, v]) => ({ week: fmt(w), kg: Math.round(v) }))

  const measures = body.filter((b) => b.waistCm || b.bodyFatPct).sort((a, b) => a.date.localeCompare(b.date)).map((b) => ({ date: fmt(b.date), cintura: b.waistCm, grasa: b.bodyFatPct }))

  return (
    <>
      <ReportHistory />
      <Win title="⚖️ Peso corporal">
        {last ? (
          <div className="grid3 mono center">
            <div><b className="gold">{last.trend}</b><div className="sub small">tendencia</div></div>
            <div><b>{(p.startWeightKg - last.trend).toFixed(1)}</b><div className="sub small">kg perdidos</div></div>
            <div><b>{first ? (first.trend - last.trend).toFixed(1) : '–'}</b><div className="sub small">desde 1er pesaje</div></div>
          </div>
        ) : <div className="sub">Pésate desde la pantalla Hoy para ver la curva.</div>}
        {trend.length > 1 && (
          <div className="chart mt">
            <ResponsiveContainer>
              <ComposedChart data={trend.map((x) => ({ ...x, d: fmt(x.date) }))}>
                <CartesianGrid stroke="#2a3478" strokeDasharray="3 3" />
                <XAxis dataKey="d" {...axis} />
                <YAxis domain={['dataMin - 1', 'dataMax + 1']} {...axis} width={36} />
                <Tooltip {...tip} />
                <Scatter dataKey="weight" fill="#59b7ff" name="Pesaje" />
                <Line dataKey="trend" stroke="#ffd75e" strokeWidth={2.5} dot={false} name="Tendencia 7 d" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="sub small mt">Los puntos son pesajes; la línea dorada es la media de 7 días. Fíjate en la línea.</div>
      </Win>

      <MeasureForm />

      {measures.length > 0 && (
        <Win title="📏 Cintura y % grasa">
          <div className="chart">
            <ResponsiveContainer>
              <LineChart data={measures}>
                <CartesianGrid stroke="#2a3478" strokeDasharray="3 3" />
                <XAxis dataKey="date" {...axis} />
                <YAxis yAxisId="a" {...axis} width={34} domain={['dataMin - 2', 'dataMax + 2']} />
                <YAxis yAxisId="b" orientation="right" {...axis} width={30} domain={['dataMin - 2', 'dataMax + 2']} />
                <Tooltip {...tip} />
                <Line yAxisId="a" dataKey="cintura" stroke="#4fe08a" strokeWidth={2} connectNulls name="Cintura cm" />
                <Line yAxisId="b" dataKey="grasa" stroke="#ff6b6b" strokeWidth={2} connectNulls name="% grasa" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Win>
      )}

      <Win title="🏋️ Fuerza por ejercicio">
        {exIds.length === 0 ? <div className="sub">Completa sesiones para ver tu evolución.</div> : (
          <>
            <Select title="Ejercicio" value={exSel} onChange={(v) => setEx(v)} options={exIds.map((id) => ({ value: id, label: EX[id]?.name ?? id }))} />
            <div className="chart mt">
              <ResponsiveContainer>
                <LineChart data={exSeries}>
                  <CartesianGrid stroke="#2a3478" strokeDasharray="3 3" />
                  <XAxis dataKey="date" {...axis} />
                  <YAxis {...axis} width={34} />
                  <Tooltip {...tip} />
                  <Line dataKey="e1rm" stroke="#ffd75e" strokeWidth={2.5} name="1RM estimado" />
                  <Line dataKey="top" stroke="#59b7ff" strokeWidth={1.5} name="Peso máx serie" />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <div className="sub small">1RM estimado (fórmula de Epley) a partir de tu mejor serie. No hace falta probar máximos.</div>
          </>
        )}
      </Win>

      {volData.length > 0 && (
        <Win title="📦 Volumen semanal (kg × reps)">
          <div className="chart">
            <ResponsiveContainer>
              <BarChart data={volData}>
                <CartesianGrid stroke="#2a3478" strokeDasharray="3 3" />
                <XAxis dataKey="week" {...axis} />
                <YAxis {...axis} width={44} />
                <Tooltip {...tip} />
                <RBar dataKey="kg" fill="#59b7ff" radius={[4, 4, 0, 0]} name="Volumen" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Win>
      )}

      <Win title="🏆 Últimos récords">
        {game.prs.length === 0 ? <div className="sub">Aún ninguno. Llegarán solos.</div> :
          game.prs.slice(0, 10).map((r, i) => (
            <div key={i} className="row between item small"><span>{EX[r.exerciseId]?.name}</span><span className="mono gold">{r.value} kg · {fmt(r.date)}</span></div>
          ))}
      </Win>
    </>
  )
}

function MeasureForm() {
  const { toast, checkpoint } = useApp()
  const [v, setV] = useState({ waistCm: '', bodyFatPct: '', chestCm: '', armCm: '', thighCm: '' })
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value })
  return (
    <Win title="📝 Medidas de hoy">
      <div className="grid3">
        <label className="f">Cintura cm<input type="number" inputMode="decimal" value={v.waistCm} onChange={set('waistCm')} /></label>
        <label className="f">% grasa<input type="number" inputMode="decimal" value={v.bodyFatPct} onChange={set('bodyFatPct')} /></label>
        <label className="f">Pecho cm<input type="number" inputMode="decimal" value={v.chestCm} onChange={set('chestCm')} /></label>
        <label className="f">Brazo cm<input type="number" inputMode="decimal" value={v.armCm} onChange={set('armCm')} /></label>
        <label className="f">Muslo cm<input type="number" inputMode="decimal" value={v.thighCm} onChange={set('thighCm')} /></label>
        <button className="btn gold" style={{ alignSelf: 'flex-end' }} onClick={async () => {
          const d = today()
          const prev = await db.body.get(d)
          const num = (x: string) => (x ? Number(x.replace(',', '.')) : undefined)
          await db.body.put({ ...prev, date: d, waistCm: num(v.waistCm) ?? prev?.waistCm, bodyFatPct: num(v.bodyFatPct) ?? prev?.bodyFatPct, chestCm: num(v.chestCm) ?? prev?.chestCm, armCm: num(v.armCm) ?? prev?.armCm, thighCm: num(v.thighCm) ?? prev?.thighCm })
          setV({ waistCm: '', bodyFatPct: '', chestCm: '', armCm: '', thighCm: '' })
          toast('Medidas guardadas')
          checkpoint()
        }}>Guardar</button>
      </div>
      <div className="sub small mt">Mide la cintura a la altura del ombligo, de pie y relajado, una vez por semana. Es mejor indicador que la báscula de grasa.</div>
    </Win>
  )
}
