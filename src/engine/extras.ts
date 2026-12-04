// ===== Extras: lo que comes o bebes fuera del menú =====
// Valores por 100 g o 100 ml. HC = hidratos disponibles (netos), como en las etiquetas europeas.
// Fuentes: etiquetas de fabricante (Coca-Cola España, Monster, cervezas españolas), USDA FoodData
// Central y Tablas de Composición de Alimentos (Moreiras y col.). Valores medios: cada marca varía.
import { FOODS } from './foods'

export interface ExtraItem {
  id: string
  name: string
  icon: string
  unit: [string, string, number] // [singular, plural, g o ml por unidad]
  kcal: number
  p: number
  f: number
  c: number
  ml?: boolean // es una bebida (se mide en ml)
  tags?: string // palabras para la búsqueda
}

export const EXTRAS: ExtraItem[] = [
  // Bebidas sin azúcar
  { id: 'cola-zero', name: 'Coca-Cola Zero / light', icon: '🥤', unit: ['lata', 'latas', 330], kcal: 0.2, p: 0, f: 0, c: 0, ml: true, tags: 'refresco cola zero light' },
  { id: 'monster-zero', name: 'Monster Zero / Ultra', icon: '⚡', unit: ['lata', 'latas', 500], kcal: 3, p: 0, f: 0, c: 0.9, ml: true, tags: 'energetica bebida energetica red bull sin azucar' },
  { id: 'refresco-zero', name: 'Refresco zero (naranja, limón…)', icon: '🥤', unit: ['lata', 'latas', 330], kcal: 2, p: 0, f: 0, c: 0.3, ml: true, tags: 'fanta aquarius zero sprite tonica zero' },
  { id: 'cafe-solo', name: 'Café solo / americano', icon: '☕', unit: ['taza', 'tazas', 100], kcal: 2, p: 0.1, f: 0, c: 0, ml: true, tags: 'cafe expreso cortado' },
  { id: 'cafe-leche', name: 'Café con leche (entera)', icon: '☕', unit: ['taza', 'tazas', 200], kcal: 33, p: 1.6, f: 1.8, c: 2.4, ml: true, tags: 'cafe leche cortado capuchino' },
  { id: 'leche', name: 'Leche entera', icon: '🥛', unit: ['vaso', 'vasos', 250], kcal: 63, p: 3.2, f: 3.6, c: 4.7, ml: true, tags: 'leche vaso' },
  // Bebidas con azúcar o alcohol
  { id: 'cola', name: 'Coca-Cola normal', icon: '🥤', unit: ['lata', 'latas', 330], kcal: 42, p: 0, f: 0, c: 10.6, ml: true, tags: 'refresco cola azucar' },
  { id: 'refresco', name: 'Refresco con azúcar', icon: '🥤', unit: ['lata', 'latas', 330], kcal: 40, p: 0, f: 0, c: 10, ml: true, tags: 'fanta sprite nestea aquarius' },
  { id: 'energetica', name: 'Bebida energética con azúcar', icon: '⚡', unit: ['lata', 'latas', 500], kcal: 46, p: 0, f: 0, c: 11, ml: true, tags: 'monster red bull energetica' },
  { id: 'zumo', name: 'Zumo de naranja', icon: '🧃', unit: ['vaso', 'vasos', 200], kcal: 45, p: 0.7, f: 0.2, c: 10.4, ml: true, tags: 'zumo naranja fruta' },
  { id: 'cerveza', name: 'Cerveza', icon: '🍺', unit: ['caña', 'cañas', 200], kcal: 42, p: 0.4, f: 0, c: 3.3, ml: true, tags: 'cerveza caña tercio birra' },
  { id: 'cerveza-sin', name: 'Cerveza sin alcohol / 0,0', icon: '🍺', unit: ['caña', 'cañas', 200], kcal: 22, p: 0.3, f: 0, c: 5, ml: true, tags: 'cerveza sin 00 tostada' },
  { id: 'vino', name: 'Vino tinto o blanco', icon: '🍷', unit: ['copa', 'copas', 150], kcal: 85, p: 0.1, f: 0, c: 2.6, ml: true, tags: 'vino copa tinto blanco rosado' },
  { id: 'copa-zero', name: 'Copa (ron, ginebra…) con refresco zero', icon: '🍸', unit: ['copa', 'copas', 250], kcal: 46, p: 0, f: 0, c: 0, ml: true, tags: 'cubata gin tonic ron cola whisky alcohol' },
  { id: 'cubata', name: 'Copa (ron, ginebra…) con refresco normal', icon: '🍸', unit: ['copa', 'copas', 250], kcal: 80, p: 0, f: 0, c: 8.5, ml: true, tags: 'cubata gin tonic ron cola whisky alcohol' },
  // Picoteo
  { id: 'patatas', name: 'Patatas fritas de bolsa', icon: '🥔', unit: ['bolsa pequeña', 'bolsas pequeñas', 40], kcal: 536, p: 6.6, f: 34.6, c: 45, tags: 'patatas chips aperitivo' },
  { id: 'nachos', name: 'Nachos / Doritos', icon: '🌮', unit: ['puñado', 'puñados', 30], kcal: 500, p: 7, f: 25, c: 57, tags: 'nachos doritos aperitivo' },
  { id: 'cacahuetes', name: 'Cacahuetes salados', icon: '🥜', unit: ['puñado', 'puñados', 30], kcal: 599, p: 24, f: 50, c: 13, tags: 'cacahuete frutos secos aperitivo' },
  { id: 'pipas', name: 'Pipas peladas', icon: '🌻', unit: ['puñado', 'puñados', 30], kcal: 584, p: 21, f: 51, c: 11, tags: 'pipas girasol semillas' },
  { id: 'choco-negro', name: 'Chocolate negro 85 %', icon: '🍫', unit: ['onza', 'onzas', 10], kcal: 580, p: 12.5, f: 46, c: 14, tags: 'chocolate negro' },
  { id: 'choco-leche', name: 'Chocolate con leche', icon: '🍫', unit: ['onza', 'onzas', 10], kcal: 535, p: 7.6, f: 30, c: 59, tags: 'chocolate leche dulce' },
  { id: 'galleta', name: 'Galletas tipo María', icon: '🍪', unit: ['galleta', 'galletas', 6], kcal: 440, p: 7, f: 13, c: 71, tags: 'galleta dulce merienda' },
  { id: 'croissant', name: 'Cruasán / bollería', icon: '🥐', unit: ['unidad', 'unidades', 60], kcal: 406, p: 8.2, f: 21, c: 43, tags: 'croissant cruasan bolleria napolitana donut' },
  { id: 'pizza', name: 'Pizza (porción)', icon: '🍕', unit: ['porción', 'porciones', 110], kcal: 266, p: 11.4, f: 9.7, c: 31, tags: 'pizza comida rapida' },
  { id: 'hamburguesa', name: 'Hamburguesa de cadena', icon: '🍔', unit: ['unidad', 'unidades', 215], kcal: 257, p: 11.6, f: 14, c: 21, tags: 'hamburguesa burger mcdonalds burger king comida rapida' },
  { id: 'croqueta', name: 'Croqueta', icon: '🍘', unit: ['croqueta', 'croquetas', 30], kcal: 250, p: 7, f: 14, c: 23, tags: 'croqueta tapa' },
  { id: 'manzana', name: 'Manzana', icon: '🍎', unit: ['pieza', 'piezas', 180], kcal: 52, p: 0.3, f: 0.2, c: 11.4, tags: 'fruta manzana' },
  { id: 'mandarina', name: 'Mandarina', icon: '🍊', unit: ['pieza', 'piezas', 80], kcal: 53, p: 0.8, f: 0.3, c: 11.5, tags: 'fruta mandarina naranja' },
  { id: 'yogur', name: 'Yogur natural', icon: '🥣', unit: ['yogur', 'yogures', 125], kcal: 61, p: 3.5, f: 3.3, c: 4.7, tags: 'yogur natural lacteo' },
]

export const EXTRA_BY_ID = Object.fromEntries(EXTRAS.map((e) => [e.id, e])) as Record<string, ExtraItem>

// Los alimentos de las recetas también se pueden añadir sueltos (huevo, jamón, almendras…)
function fromFood(key: string): ExtraItem {
  const f = FOODS[key]
  return { id: `food:${key}`, name: f.name, icon: '🍽️', unit: f.hh ? [f.hh[0], f.hh[1], f.hh[2]] : ['g', 'g', 1], kcal: f.kcal, p: f.p, f: f.f, c: f.c }
}
export function extraById(id: string): ExtraItem | null {
  if (id.startsWith('food:')) return FOODS[id.slice(5)] ? fromFood(id.slice(5)) : null
  return EXTRA_BY_ID[id] ?? null
}

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
export function searchExtras(q: string): ExtraItem[] {
  const n = norm(q.trim())
  const foods = Object.keys(FOODS).filter((k) => !['pasta_curry', 'harina_almendra'].includes(k)).map(fromFood)
  if (!n) return EXTRAS
  return [...EXTRAS, ...foods].filter((e) => norm(`${e.name} ${e.tags ?? ''}`).includes(n))
}

/** Macros de una cantidad: units = número de unidades (latas, puñados…) */
export function extraMacros(e: ExtraItem, units: number) {
  const g = e.unit[2] * units
  const k = g / 100
  return { grams: Math.round(g), kcal: Math.round(e.kcal * k), protein: Math.round(e.p * k), fat: Math.round(e.f * k), netCarbs: Math.round(e.c * k * 10) / 10 }
}

export function qtyLabel(e: ExtraItem, units: number) {
  if (e.unit[2] === 1) return `${Math.round(units)} g`
  const u = Number.isInteger(units) ? String(units) : units.toFixed(1).replace('.', ',')
  return `${u} ${units === 1 ? e.unit[0] : e.unit[1]} (${Math.round(e.unit[2] * units)} ${e.ml ? 'ml' : 'g'})`
}
