// Valores por 100 g en crudo (kcal, proteína, grasa, carbos netos = HC − fibra).
// Fuentes: USDA FoodData Central (SR Legacy) y Tablas de Composición de Alimentos
// de Moreiras y col. (fichas del Ministerio de Agricultura, Pesca y Alimentación).
// Revisado dic. 2026: contramuslo, panceta, atún, cordero, merluza, queso curado, pavo y jamón.
export interface Food {
  name: string
  kcal: number
  p: number
  f: number
  c: number
  unit?: { label: string; g: number } // para la lista de la compra
  hh?: [string, string, number] // medida casera: [singular, plural, gramos por unidad]
  aisle: 'Carne y pescado' | 'Huevos y lácteos' | 'Fruta y verdura' | 'Despensa' | 'Frutos secos' | 'Panadería'
}

export const FOODS: Record<string, Food> = {
  muslo_pollo: { name: 'Contramuslo de pollo sin piel', kcal: 121, p: 19.7, f: 4.1, c: 0, hh: ['contramuslo', 'contramuslos', 100], aisle: 'Carne y pescado' },
  pechuga: { name: 'Pechuga de pollo', kcal: 120, p: 23, f: 2.6, c: 0, hh: ['filete', 'filetes', 150], aisle: 'Carne y pescado' },
  ternera_picada: { name: 'Carne picada de ternera 15 %', kcal: 215, p: 19, f: 15, c: 0, aisle: 'Carne y pescado' },
  cerdo_lomo: { name: 'Lomo de cerdo', kcal: 160, p: 22, f: 8, c: 0, hh: ['filete', 'filetes', 100], aisle: 'Carne y pescado' },
  panceta: { name: 'Panceta / bacon', kcal: 393, p: 13.7, f: 37, c: 0, hh: ['loncha', 'lonchas', 15], aisle: 'Carne y pescado' },
  chorizo: { name: 'Chorizo', kcal: 455, p: 24, f: 38, c: 2, hh: ['rodaja', 'rodajas', 5], aisle: 'Carne y pescado' },
  salmon: { name: 'Salmón', kcal: 208, p: 20, f: 13, c: 0, hh: ['lomo', 'lomos', 150], aisle: 'Carne y pescado' },
  bacalao: { name: 'Bacalao fresco', kcal: 82, p: 18, f: 0.7, c: 0, hh: ['lomo', 'lomos', 150], aisle: 'Carne y pescado' },
  gambas: { name: 'Gambas peladas', kcal: 85, p: 20, f: 0.5, c: 0, hh: ['gamba', 'gambas', 10], aisle: 'Carne y pescado' },
  atun_lata: { name: 'Atún en aceite (escurrido)', kcal: 198, p: 29, f: 8.2, c: 0, unit: { label: 'lata', g: 52 }, hh: ['lata', 'latas', 52], aisle: 'Despensa' },
  cordero: { name: 'Cordero (pierna)', kcal: 230, p: 17.9, f: 17.1, c: 0, aisle: 'Carne y pescado' },
  pavo: { name: 'Pechuga de pavo', kcal: 114, p: 23.7, f: 1.5, c: 0, hh: ['filete', 'filetes', 120], aisle: 'Carne y pescado' },
  jamon: { name: 'Jamón serrano', kcal: 241, p: 31, f: 13, c: 0, hh: ['loncha', 'lonchas', 15], aisle: 'Carne y pescado' },
  merluza: { name: 'Merluza', kcal: 89, p: 15.9, f: 2.8, c: 0, hh: ['lomo', 'lomos', 150], aisle: 'Carne y pescado' },
  sardinas: { name: 'Sardinas en aceite (escurridas)', kcal: 210, p: 24, f: 12.5, c: 0, unit: { label: 'lata', g: 85 }, hh: ['lata', 'latas', 85], aisle: 'Despensa' },
  salmon_ahumado: { name: 'Salmón ahumado', kcal: 180, p: 22, f: 10, c: 0, hh: ['loncha', 'lonchas', 20], aisle: 'Carne y pescado' },
  huevo: { name: 'Huevos', kcal: 143, p: 12.6, f: 9.5, c: 0.7, unit: { label: 'ud', g: 60 }, hh: ['huevo', 'huevos', 60], aisle: 'Huevos y lácteos' },
  yogur_griego: { name: 'Yogur griego natural', kcal: 120, p: 5, f: 10, c: 4, hh: ['yogur', 'yogures', 125], aisle: 'Huevos y lácteos' },
  skyr: { name: 'Skyr natural', kcal: 63, p: 11, f: 0.2, c: 4, hh: ['tarrina', 'tarrinas', 150], aisle: 'Huevos y lácteos' },
  queso_curado: { name: 'Queso curado', kcal: 420, p: 32, f: 32, c: 0.5, hh: ['loncha fina', 'lonchas finas', 15], aisle: 'Huevos y lácteos' },
  mozzarella: { name: 'Mozzarella', kcal: 280, p: 22, f: 21, c: 2, hh: ['bola', 'bolas', 125], aisle: 'Huevos y lácteos' },
  feta: { name: 'Queso feta', kcal: 265, p: 14, f: 21, c: 4, hh: ['cucharada desmigada', 'cucharadas desmigadas', 15], aisle: 'Huevos y lácteos' },
  queso_crema: { name: 'Queso crema', kcal: 250, p: 6, f: 24, c: 3.5, hh: ['cucharada', 'cucharadas', 15], aisle: 'Huevos y lácteos' },
  queso_cabra: { name: 'Rulo de queso de cabra', kcal: 300, p: 19, f: 24, c: 1, hh: ['rodaja', 'rodajas', 20], aisle: 'Huevos y lácteos' },
  parmesano: { name: 'Parmesano', kcal: 420, p: 36, f: 29, c: 3, hh: ['cucharada rallada', 'cucharadas ralladas', 5], aisle: 'Huevos y lácteos' },
  nata: { name: 'Nata para cocinar 35 %', kcal: 340, p: 2, f: 35, c: 3, hh: ['cucharada', 'cucharadas', 15], aisle: 'Huevos y lácteos' },
  mantequilla: { name: 'Mantequilla', kcal: 717, p: 1, f: 81, c: 0, hh: ['cucharadita', 'cucharaditas', 5], aisle: 'Huevos y lácteos' },
  aceite: { name: 'Aceite de oliva virgen extra', kcal: 884, p: 0, f: 100, c: 0, hh: ['cucharada', 'cucharadas', 10], aisle: 'Despensa' },
  leche_coco: { name: 'Leche de coco (lata)', kcal: 197, p: 2, f: 21, c: 3, hh: ['lata', 'latas', 400], aisle: 'Despensa' },
  aguacate: { name: 'Aguacate', kcal: 160, p: 2, f: 15, c: 2, unit: { label: 'ud', g: 150 }, hh: ['aguacate', 'aguacates', 150], aisle: 'Fruta y verdura' },
  brocoli: { name: 'Brócoli', kcal: 34, p: 2.8, f: 0.4, c: 4, hh: ['ramillete', 'ramilletes', 25], aisle: 'Fruta y verdura' },
  coliflor: { name: 'Coliflor', kcal: 25, p: 1.9, f: 0.3, c: 3, hh: ['cabeza', 'cabezas', 600], aisle: 'Fruta y verdura' },
  espinaca: { name: 'Espinacas', kcal: 23, p: 2.9, f: 0.4, c: 1.4, hh: ['puñado', 'puñados', 30], aisle: 'Fruta y verdura' },
  calabacin: { name: 'Calabacín', kcal: 17, p: 1.2, f: 0.3, c: 2.1, hh: ['calabacín mediano', 'calabacines medianos', 250], aisle: 'Fruta y verdura' },
  champinon: { name: 'Champiñones', kcal: 22, p: 3.1, f: 0.3, c: 2.3, hh: ['champiñón', 'champiñones', 20], aisle: 'Fruta y verdura' },
  pimiento: { name: 'Pimiento rojo', kcal: 31, p: 1, f: 0.3, c: 4, hh: ['pimiento', 'pimientos', 150], aisle: 'Fruta y verdura' },
  col: { name: 'Col / repollo', kcal: 25, p: 1.3, f: 0.1, c: 3.3, hh: ['hoja grande', 'hojas grandes', 40], aisle: 'Fruta y verdura' },
  judia_verde: { name: 'Judía verde', kcal: 31, p: 1.8, f: 0.2, c: 4.3, hh: ['puñado', 'puñados', 50], aisle: 'Fruta y verdura' },
  esparrago: { name: 'Espárragos verdes', kcal: 20, p: 2.2, f: 0.1, c: 1.8, hh: ['espárrago', 'espárragos', 15], aisle: 'Fruta y verdura' },
  berenjena: { name: 'Berenjena', kcal: 25, p: 1, f: 0.2, c: 3, hh: ['berenjena', 'berenjenas', 300], aisle: 'Fruta y verdura' },
  rucula: { name: 'Rúcula', kcal: 25, p: 2.6, f: 0.7, c: 2, hh: ['puñado', 'puñados', 20], aisle: 'Fruta y verdura' },
  lechuga: { name: 'Lechuga / mezclum', kcal: 15, p: 1.4, f: 0.2, c: 1.5, hh: ['puñado', 'puñados', 30], aisle: 'Fruta y verdura' },
  pepino: { name: 'Pepino', kcal: 15, p: 0.7, f: 0.1, c: 3, hh: ['pepino', 'pepinos', 250], aisle: 'Fruta y verdura' },
  tomate: { name: 'Tomate', kcal: 18, p: 0.9, f: 0.2, c: 2.7, hh: ['tomate mediano', 'tomates medianos', 120], aisle: 'Fruta y verdura' },
  cebolla: { name: 'Cebolla', kcal: 40, p: 1.1, f: 0.1, c: 7.6, hh: ['cebolla', 'cebollas', 150], aisle: 'Fruta y verdura' },
  ajo: { name: 'Ajo', kcal: 149, p: 6.4, f: 0.5, c: 31, unit: { label: 'diente', g: 5 }, hh: ['diente', 'dientes', 5], aisle: 'Fruta y verdura' },
  limon: { name: 'Limón', kcal: 29, p: 1, f: 0.3, c: 6, unit: { label: 'ud', g: 100 }, hh: ['limón', 'limones', 100], aisle: 'Fruta y verdura' },
  frutos_rojos: { name: 'Frutos rojos (congelados)', kcal: 45, p: 1, f: 0.3, c: 7, hh: ['puñado', 'puñados', 40], aisle: 'Fruta y verdura' },
  almendra: { name: 'Almendras', kcal: 579, p: 21, f: 50, c: 9.5, hh: ['almendra', 'almendras', 1.2], aisle: 'Frutos secos' },
  nuez: { name: 'Nueces', kcal: 654, p: 15, f: 65, c: 7, hh: ['nuez pelada', 'nueces peladas', 5], aisle: 'Frutos secos' },
  chia: { name: 'Semillas de chía', kcal: 486, p: 17, f: 31, c: 8, hh: ['cucharada', 'cucharadas', 10], aisle: 'Frutos secos' },
  crema_cacahuete: { name: 'Crema de cacahuete 100 %', kcal: 600, p: 25, f: 50, c: 12, hh: ['cucharada', 'cucharadas', 15], aisle: 'Frutos secos' },
  aceitunas: { name: 'Aceitunas', kcal: 145, p: 1, f: 15, c: 0.5, hh: ['aceituna', 'aceitunas', 4], aisle: 'Despensa' },
  tomate_triturado: { name: 'Tomate triturado', kcal: 32, p: 1.6, f: 0.3, c: 5, hh: ['cucharada', 'cucharadas', 15], aisle: 'Despensa' },
  pesto: { name: 'Pesto', kcal: 480, p: 5, f: 48, c: 5, hh: ['cucharada', 'cucharadas', 15], aisle: 'Despensa' },
  pasta_curry: { name: 'Pasta de curry rojo', kcal: 110, p: 2, f: 5, c: 12, hh: ['cucharada', 'cucharadas', 15], aisle: 'Despensa' },
  salsa_soja: { name: 'Salsa de soja / tamari', kcal: 60, p: 10, f: 0, c: 5, hh: ['cucharada', 'cucharadas', 15], aisle: 'Despensa' },
  cacao: { name: 'Cacao puro en polvo', kcal: 230, p: 20, f: 14, c: 20, hh: ['cucharada', 'cucharadas', 7], aisle: 'Despensa' },
  harina_almendra: { name: 'Harina de almendra', kcal: 600, p: 21, f: 52, c: 10, hh: ['cucharada', 'cucharadas', 8], aisle: 'Despensa' },
  // Guarniciones de hidratos (modo familia, para quien no hace keto). Pesos en crudo.
  arroz: { name: 'Arroz (en crudo)', kcal: 350, p: 7, f: 0.6, c: 77, hh: ['cucharada', 'cucharadas', 15], aisle: 'Despensa' },
  pasta: { name: 'Pasta (en crudo)', kcal: 355, p: 12, f: 1.5, c: 71, hh: ['puñado', 'puñados', 30], aisle: 'Despensa' },
  patata: { name: 'Patata', kcal: 77, p: 2, f: 0.1, c: 15, hh: ['patata mediana', 'patatas medianas', 170], aisle: 'Fruta y verdura' },
  pan: { name: 'Pan', kcal: 265, p: 9, f: 3, c: 49, hh: ['rebanada', 'rebanadas', 30], aisle: 'Panadería' },
  pan_hamburguesa: { name: 'Pan de hamburguesa', kcal: 270, p: 9, f: 4, c: 47, hh: ['pan', 'panes', 60], unit: { label: 'ud', g: 60 }, aisle: 'Panadería' },
  tortilla_trigo: { name: 'Tortillas de trigo', kcal: 300, p: 8, f: 7, c: 50, hh: ['tortilla', 'tortillas', 40], unit: { label: 'ud', g: 40 }, aisle: 'Panadería' },
  pan_pita: { name: 'Pan de pita', kcal: 275, p: 9, f: 1, c: 55, hh: ['pita', 'pitas', 60], unit: { label: 'ud', g: 60 }, aisle: 'Panadería' },
  platano: { name: 'Plátano', kcal: 89, p: 1, f: 0.3, c: 20, hh: ['plátano', 'plátanos', 120], unit: { label: 'ud', g: 120 }, aisle: 'Fruta y verdura' },
  // Hidratos para la dieta normal (recetas con legumbres e integrales)
  lentejas: { name: 'Lentejas (en crudo)', kcal: 352, p: 24.6, f: 1.1, c: 52.7, hh: ['puñado', 'puñados', 30], aisle: 'Despensa' },
  garbanzos: { name: 'Garbanzos cocidos (bote, escurridos)', kcal: 138, p: 7, f: 2.5, c: 16.6, hh: ['bote', 'botes', 250], unit: { label: 'bote', g: 250 }, aisle: 'Despensa' },
  arroz_integral: { name: 'Arroz integral (en crudo)', kcal: 349, p: 8.2, f: 2.5, c: 72, hh: ['cucharada', 'cucharadas', 15], aisle: 'Despensa' },
  pasta_integral: { name: 'Pasta integral (en crudo)', kcal: 352, p: 13, f: 2.5, c: 63, hh: ['puñado', 'puñados', 30], aisle: 'Despensa' },
  avena: { name: 'Copos de avena', kcal: 375, p: 12.5, f: 7, c: 60, hh: ['cucharada', 'cucharadas', 10], aisle: 'Despensa' },
  pan_integral: { name: 'Pan integral', kcal: 258, p: 8, f: 1, c: 49, hh: ['rebanada', 'rebanadas', 30], aisle: 'Panadería' },
  tahini: { name: 'Tahini', kcal: 595, p: 17, f: 54, c: 9, hh: ['cucharada', 'cucharadas', 15], aisle: 'Despensa' },
}

const WHOLE = ['pan_hamburguesa', 'tortilla_trigo', 'pan_pita', 'huevo', 'gambas', 'champinon', 'esparrago', 'aceitunas', 'muslo_pollo']
const FR: [number, string][] = [[0.25, '¼'], [0.33, '⅓'], [0.5, '½'], [0.66, '⅔'], [0.75, '¾']]

// "180 g de huevo" → "3 huevos"; "15 g de aceite" → "1½ cucharadas"
export function household(key: string, grams: number): string | null {
  const f = FOODS[key]
  if (!f.hh) return null
  const [one, many, g] = f.hh
  const n = grams / g
  if (n < 0.16) return g >= 50 ? 'un trozo pequeño' : 'una pizca'
  const big = n >= 8 || g < 6 || WHOLE.includes(key) // cosas que se cuentan enteras
  if (big) { const r = Math.round(n); if (r >= 1) return `${r} ${r === 1 ? one : many}` } // menos de medio: en fracción («⅓ huevo»)
  const whole = Math.floor(n)
  const rest = n - whole
  let frac = ''
  let w = whole
  if (rest > 0.85) w++
  else if (rest > 0.15) frac = FR.reduce((a, b) => (Math.abs(b[0] - rest) < Math.abs(a[0] - rest) ? b : a))[1]
  const label = w + (frac ? 0.5 : 0) > 1 ? many : one
  return `${w || ''}${frac}${w || frac ? ' ' : ''}${label}`.trim()
}

// ===== Sustituciones =====
export type FoodCat = 'hidrato' | 'carne' | 'pescado' | 'huevo' | 'lacteo' | 'queso' | 'verdura' | 'hoja' | 'grasa' | 'fruto_seco' | 'fruta' | 'salsa'

export const CAT: Record<string, FoodCat> = {
  muslo_pollo: 'carne', pechuga: 'carne', ternera_picada: 'carne', cerdo_lomo: 'carne', cordero: 'carne', panceta: 'carne', chorizo: 'carne', pavo: 'carne', jamon: 'carne',
  salmon: 'pescado', bacalao: 'pescado', gambas: 'pescado', atun_lata: 'pescado', merluza: 'pescado', sardinas: 'pescado', salmon_ahumado: 'pescado',
  huevo: 'huevo',
  yogur_griego: 'lacteo', skyr: 'lacteo', nata: 'lacteo', leche_coco: 'lacteo',
  queso_curado: 'queso', mozzarella: 'queso', feta: 'queso', parmesano: 'queso', queso_crema: 'queso', queso_cabra: 'queso',
  brocoli: 'verdura', coliflor: 'verdura', calabacin: 'verdura', champinon: 'verdura', pimiento: 'verdura', col: 'verdura', judia_verde: 'verdura',
  esparrago: 'verdura', berenjena: 'verdura', pepino: 'verdura', tomate: 'verdura', cebolla: 'verdura',
  espinaca: 'hoja', lechuga: 'hoja', rucula: 'hoja',
  aceite: 'grasa', mantequilla: 'grasa', aguacate: 'grasa', aceitunas: 'grasa', tahini: 'grasa',
  almendra: 'fruto_seco', nuez: 'fruto_seco', chia: 'fruto_seco', crema_cacahuete: 'fruto_seco', harina_almendra: 'fruto_seco',
  frutos_rojos: 'fruta', limon: 'fruta',
  tomate_triturado: 'salsa', pasta_curry: 'salsa', salsa_soja: 'salsa', pesto: 'salsa', cacao: 'salsa', ajo: 'salsa',
  arroz: 'hidrato', pasta: 'hidrato', lentejas: 'hidrato', garbanzos: 'hidrato', arroz_integral: 'hidrato', pasta_integral: 'hidrato', avena: 'hidrato', pan_integral: 'hidrato', patata: 'hidrato', pan: 'hidrato', pan_hamburguesa: 'hidrato', tortilla_trigo: 'hidrato', pan_pita: 'hidrato', platano: 'hidrato',
}

// Qué categorías pueden sustituirse entre sí
const FAMILY: Record<FoodCat, FoodCat[]> = {
  carne: ['carne', 'pescado'], pescado: ['pescado', 'carne'], huevo: ['huevo', 'carne', 'pescado'],
  lacteo: ['lacteo'], queso: ['queso'], verdura: ['verdura', 'hoja'], hoja: ['hoja', 'verdura'],
  grasa: ['grasa'], fruto_seco: ['fruto_seco'], fruta: ['fruta'], salsa: ['salsa'], hidrato: ['hidrato'],
}

export interface SubOption { food: string; grams: number; dKcal: number; dProt: number; dCarb: number; warn?: string }

// Gramos equivalentes: proteínas igualan proteína, verduras igualan peso, grasas y quesos igualan calorías
export function substitutes(orig: string, grams: number, disliked: string[] = []): SubOption[] {
  const cat = CAT[orig]
  const o = FOODS[orig]
  const fam = FAMILY[cat] ?? [cat]
  const bad = (k: string) => disliked.some((d) => FOODS[k].name.toLowerCase().includes(d.toLowerCase()))
  return Object.keys(FOODS)
    .filter((k) => k !== orig && fam.includes(CAT[k]) && !bad(k))
    .map((k) => {
      const f = FOODS[k]
      let g: number
      if (['carne', 'pescado', 'huevo'].includes(cat)) g = f.p > 0 ? (grams * o.p) / f.p : grams
      else if (['verdura', 'hoja', 'fruta', 'salsa'].includes(cat)) g = grams
      else g = f.kcal > 0 ? (grams * o.kcal) / f.kcal : grams
      g = Math.round(g / 5) * 5 || 5
      const dKcal = Math.round((f.kcal * g - o.kcal * grams) / 100)
      const dProt = Math.round((f.p * g - o.p * grams) / 100)
      const dCarb = Math.round(((f.c * g - o.c * grams) / 100) * 10) / 10
      const warn = dCarb > 3 ? `+${dCarb} g HC` : dKcal > 120 ? `+${dKcal} kcal` : undefined
      return { food: k, grams: g, dKcal, dProt, dCarb, warn }
    })
    .sort((a, b) => Math.abs(a.dKcal) + Math.max(0, a.dCarb) * 20 - (Math.abs(b.dKcal) + Math.max(0, b.dCarb) * 20))
}
