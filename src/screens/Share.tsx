import { useState } from 'react'
import { useApp } from '../store'
import { SLOT_ICON } from '../ui'
import { REC, mealIng, mealMacros, recipeMacros, type Recipe } from '../engine/recipes'
import { FOODS, household } from '../engine/foods'
import { dayMacros } from '../engine/mealplan'
import { dayLong, fmt } from '../engine/dates'
import { familyMeal, sideFor, type Portion } from '../engine/household'
import type { DayMenu, PlannedMeal } from '../types'

export const SIDE_HOW: Record<string, string> = {
  arroz: 'Arroz: hierve en agua con sal (2 partes de agua por 1 de arroz) 15-18 min y deja reposar tapado 5 min.',
  pasta: 'Pasta: en agua hirviendo con sal, el tiempo del paquete (8-11 min). Mezcla con la salsa en el plato de quien la coma.',
  patata: 'Patata: en dados, al horno 25-30 min a 200 °C con un poco de aceite, o cocida 15-20 min.',
  pan: 'Pan: tostado o tal cual, al lado.',
  pan_hamburguesa: 'Pan de hamburguesa: tuéstalo 1 min en la sartén y monta la burger dentro.',
  tortilla_trigo: 'Tortillas: calienta 20 s por lado en la sartén y rellena con el guiso.',
  pan_pita: 'Pita: calienta 1 min en la sartén o tostadora y rellena o acompaña.',
  platano: 'Fruta: un plátano o fruta de temporada al lado.',
}

// ===== Textos para compartir (WhatsApp usa *negrita* y _cursiva_) =====
export type ShareLevel = 'simple' | 'full'
const SLOT_NAME: Record<string, string> = { desayuno: 'Desayuno', comida: 'Comida', snack: 'Snack', cena: 'Cena' }
const macLine = (m: { kcal: number; protein: number; fat: number; netCarbs: number }) => `${m.kcal} kcal · P ${m.protein} g · G ${m.fat} g · HC ${m.netCarbs} g`
const qty = (f: string, g: number) => { const h = household(f, g); return `${Math.round(g)} g${h ? ` (≈ ${h})` : ''}` }
const low = (f: string) => FOODS[f].name.toLowerCase().replace(' (en crudo)', '')

function stepsText(r: Recipe, extra: string[]): string[] {
  return ['', '*Cómo se hace*', ...extra, ...r.steps.map((s, i) => `${i + 1}. ${s}`), ...(r.batch ? ['📦 Se guarda en táper hermético en la nevera hasta 3 días.'] : [])]
}

/** Un plato del menú, con las cantidades tal como se ven (solo yo o grupo) */
export function mealShareText(m: PlannedMeal, pors: Portion[] | null, you: string, level: ShareLevel, withSlot = true): string {
  const r = REC[m.recipeId]
  const mac = mealMacros(m)
  const batchDays = m.batchDays ?? (m.batchLabel?.includes('lun-mié') || m.batchLabel?.includes('jue-sáb') ? 3 : m.batchLabel ? 2 : 1)
  const cookMult = m.cookToday && m.batchLabel ? batchDays : 1
  const fam = pors ? familyMeal(m, pors) : null
  const L: string[] = []
  L.push(`${withSlot ? `${SLOT_ICON[m.slot]} *${SLOT_NAME[m.slot]}:* ` : '🍽️ '}*${r.name}*`)
  if (r.whatIs) L.push(`_${r.whatIs}_`)
  L.push(`${macLine(mac)}${fam ? ` (ración de ${you})` : ''}`)
  if (m.batchLabel) L.push(m.cookToday ? `🔪 Hoy se cocina el lote para ${cookMult} días${fam ? ` y ${1 + pors!.length} personas` : ''}` : '📦 Del táper: solo calentar')
  if (fam) {
    L.push('', '*Reparto*', `• ${you}: 1 ración${m.side ? ` + ${qty(m.side[0], m.side[1])} de ${low(m.side[0])}` : ''}`)
    for (const x of pors!) {
      const side = sideFor(m, x)
      L.push(`• ${x.member.name}: ×${x.plate.toString().replace('.', ',')}${side ? ` + ${qty(side.food, side.grams)} de ${low(side.food)}` : ''}`)
      for (const sw of fam.swaps[x.member.id] ?? []) L.push(`   ↳ sin ${low(sw.from)}${sw.to ? `: ${sw.grams} g de ${low(sw.to)} aparte` : ''}`)
    }
  }
  L.push('', `*Ingredientes${fam ? ` (todo el grupo${cookMult > 1 ? `, ${cookMult} días` : ''})` : cookMult > 1 ? ` (${cookMult} raciones)` : ''}*`)
  const ing = fam ? fam.ing.map((x) => [x.food, x.grams * cookMult, x.was] as [string, number, string?]) : mealIng(m).map(([f, g, was]) => [f, g * m.factor * cookMult, was] as [string, number, string?])
  for (const [f, g, was] of ing) L.push(`• ${FOODS[f].name}: ${qty(f, g)}${was ? ` _(en vez de ${low(was)})_` : ''}`)
  if (m.side && !fam) L.push(`• ➕ ${FOODS[m.side[0]].name}: ${qty(m.side[0], m.side[1])} _(guarnición aparte)_`)
  if (fam) for (const [f, g] of Object.entries(fam.sides)) L.push(`• ➕ ${FOODS[f].name}: ${qty(f, g * cookMult)} _(guarnición aparte)_`)
  if (level === 'full') {
    const sides = [...new Set([...(fam ? Object.keys(fam.sides) : []), ...(m.side ? [m.side[0]] : [])])]
    const subs = Object.entries(m.subs ?? {}).filter(([o, [n]]) => o !== n)
    const extra = [
      ...(sides.length ? [`➕ Guarnición: ${sides.map((f) => SIDE_HOW[f]).join(' ')}`] : []),
      ...(subs.length ? [`🔁 En los pasos, usa ${subs.map(([o, [n]]) => `${low(n)} donde ponga ${low(o)}`).join('; ')}.`] : []),
    ]
    L.push(...stepsText(r, extra))
  }
  return L.join('\n')
}

/** El menú de un día entero */
export function dayShareText(day: DayMenu, pors: Portion[] | null, you: string, level: ShareLevel): string {
  const d = dayMacros(day)
  const head = [`🍽️ *Menú del ${dayLong(day.date)} ${fmt(day.date)}*${pors ? ' · grupo' : ''}`, `Total del día${pors ? ` (${you})` : ''}: ${macLine(d)}`]
  return [...head, ...day.meals.map((m) => '\n' + mealShareText(m, pors, you, level))].join('\n') + '\n\n_Hecho con Forja_'
}

/** Una receta del recetario, en su ración base */
export function recipeShareText(r: Recipe, level: ShareLevel): string {
  const L = [`🍽️ *${r.name}*`, `${r.cuisine} · ${r.minutes} min`]
  if (r.whatIs) L.push(`_${r.whatIs}_`)
  L.push(`${macLine(recipeMacros(r))} (1 ración)`, '', '*Ingredientes (1 ración)*')
  for (const [f, g] of r.ing) L.push(`• ${FOODS[f].name}: ${qty(f, g)}`)
  if (level === 'full') L.push(...stepsText(r, []))
  return L.join('\n') + '\n\n_Hecho con Forja_'
}

// Icono de compartir (caja con flecha), discreto
export function ShareIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3v12" /><path d="M7 8l5-5 5 5" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" />
    </svg>
  )
}

/** Ventana: elegir simplificada o con explicación, vista previa y enviar */
export function ShareSheet({ title, build, onClose }: { title: string; build: (l: ShareLevel) => string; onClose: () => void }) {
  const { toast } = useApp()
  const [level, setLevel] = useState<ShareLevel>('simple')
  const text = level === 'simple' ? build('simple') + '' : build('full')
  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ title, text }); return }
      await navigator.clipboard.writeText(text)
      toast('📋 Copiado: pégalo donde quieras')
    } catch (e) {
      if ((e as Error).name !== 'AbortError') toast('No se pudo compartir')
    }
  }
  return (
    <div className="overlay" onClick={onClose}>
      <div className="win" style={{ width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
        <h2>📤 {title}</h2>
        <div className="row" style={{ gap: 8 }}>
          <button className={`btn sm grow ${level === 'simple' ? 'on' : 'ghost'}`} onClick={() => setLevel('simple')}>⚖️ Simplificada</button>
          <button className={`btn sm grow ${level === 'full' ? 'on' : 'ghost'}`} onClick={() => setLevel('full')}>👨‍🍳 Con explicación</button>
        </div>
        <div className="sub small mt">{level === 'simple' ? 'Platos, cantidades, calorías y macros.' : 'Lo mismo y además los pasos para cocinarlo.'}</div>
        <pre className="small mt" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', fontFamily: 'inherit', background: '#050a2e', border: '1px solid #3a4290', borderRadius: 6, padding: 10, maxHeight: '38vh', overflowY: 'auto', margin: '10px 0 0' }}>{text}</pre>
        <a className="btn gold block mt" style={{ display: 'block', boxSizing: 'border-box', textAlign: 'center', textDecoration: 'none' }} href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer">💬 Enviar por WhatsApp</a>
        <button className="btn ghost block mt" onClick={share}>📤 Compartir…</button>
        <button className="btn ghost block mt" onClick={onClose}>Cerrar</button>
      </div>
    </div>
  )
}
