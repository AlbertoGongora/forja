import type { Macros, MealSlot } from '../types'
import { FOODS } from './foods'

export interface Recipe {
  id: string
  name: string
  cuisine: string
  slots: MealSlot[]
  batch: boolean // aguanta 3 días en nevera
  minutes: number
  ing: [string, number][] // [food, gramos por ración]
  steps: string[]
}

export const RECIPES: Recipe[] = [
  // ===== Desayunos =====
  { id: 'revuelto-aguacate', name: 'Revuelto con panceta y aguacate', cuisine: 'Brunch', slots: ['desayuno'], batch: false, minutes: 10,
    ing: [['huevo', 180], ['panceta', 30], ['aguacate', 75], ['mantequilla', 5], ['espinaca', 40]],
    steps: ['Dora la panceta en la sartén.', 'Saltea las espinacas en la misma grasa 1 min.', 'Añade los huevos batidos con la mantequilla y remueve a fuego bajo.', 'Sirve con el aguacate en láminas, sal y pimienta.'] },
  { id: 'shakshuka', name: 'Shakshuka con feta', cuisine: 'Magrebí', slots: ['desayuno', 'cena'], batch: false, minutes: 20,
    ing: [['huevo', 180], ['tomate_triturado', 120], ['pimiento', 40], ['feta', 30], ['aceite', 10], ['ajo', 5]],
    steps: ['Sofríe ajo y pimiento en tiras en el aceite.', 'Añade tomate, comino, pimentón y sal; 8 min a fuego medio.', 'Haz huecos y casca los huevos. Tapa 5-6 min.', 'Desmiga el feta por encima.'] },
  { id: 'yogur-bowl', name: 'Bowl de yogur griego, nueces y frutos rojos', cuisine: 'Mediterránea', slots: ['desayuno'], batch: false, minutes: 3,
    ing: [['yogur_griego', 100], ['skyr', 150], ['nuez', 20], ['frutos_rojos', 30], ['chia', 10]],
    steps: ['Mezcla yogur y skyr.', 'Añade frutos rojos, nueces troceadas y chía. Canela al gusto.'] },
  { id: 'tortilla-feta', name: 'Tortilla de espinacas y feta', cuisine: 'Griega', slots: ['desayuno', 'cena'], batch: true, minutes: 15,
    ing: [['huevo', 180], ['espinaca', 60], ['feta', 40], ['aceite', 8]],
    steps: ['Saltea las espinacas en aceite.', 'Bate los huevos, añade espinacas y feta.', 'Cuaja a fuego medio-bajo y da la vuelta. Aguanta 3 días en nevera.'] },
  { id: 'chia-pudding', name: 'Pudding de chía, coco y cacao', cuisine: 'Batch', slots: ['desayuno', 'snack'], batch: true, minutes: 5,
    ing: [['chia', 30], ['leche_coco', 100], ['skyr', 120], ['cacao', 8], ['almendra', 10]],
    steps: ['Mezcla chía, leche de coco, skyr y cacao. Edulcorante al gusto.', 'Reparte en tarros y deja en la nevera mínimo 4 h.', 'Al servir, almendras por encima. Hasta 4 días en nevera.'] },

  // ===== Lotes (comida/cena) =====
  { id: 'tikka', name: 'Pollo tikka masala con arroz de coliflor', cuisine: 'India', slots: ['comida', 'cena'], batch: true, minutes: 35,
    ing: [['muslo_pollo', 200], ['tomate_triturado', 60], ['nata', 40], ['yogur_griego', 30], ['coliflor', 150], ['mantequilla', 10], ['ajo', 5]],
    steps: ['Marina el pollo en dados con yogur, garam masala, cúrcuma, comino y ajo (mín. 15 min).', 'Dóralo en mantequilla.', 'Añade tomate y especias, 10 min. Termina con la nata.', 'Ralla la coliflor y saltéala 5 min como "arroz".'] },
  { id: 'curry-rojo', name: 'Curry rojo tailandés de pollo y judías', cuisine: 'Tailandesa', slots: ['comida', 'cena'], batch: true, minutes: 25,
    ing: [['muslo_pollo', 200], ['leche_coco', 100], ['pasta_curry', 15], ['judia_verde', 100], ['pimiento', 30], ['salsa_soja', 10]],
    steps: ['Fríe la pasta de curry 1 min en un poco de leche de coco.', 'Añade el pollo en tiras y dóralo.', 'Agrega el resto de leche de coco, judías y pimiento. 12 min.', 'Ajusta con soja y lima si tienes.'] },
  { id: 'chili', name: 'Chili con carne sin alubias', cuisine: 'Tex-Mex', slots: ['comida', 'cena'], batch: true, minutes: 40,
    ing: [['ternera_picada', 200], ['tomate_triturado', 80], ['pimiento', 40], ['calabacin', 80], ['queso_curado', 20], ['aguacate', 50]],
    steps: ['Dora la carne con comino, chile, pimentón ahumado y orégano.', 'Añade pimiento y calabacín en dados (sustituyen a las alubias).', 'Tomate y 20 min a fuego lento.', 'Sirve con queso rallado y aguacate.'] },
  { id: 'albondigas', name: 'Albóndigas en salsa con espaguetis de calabacín', cuisine: 'Italiana', slots: ['comida', 'cena'], batch: true, minutes: 40,
    ing: [['ternera_picada', 180], ['parmesano', 15], ['huevo', 20], ['tomate_triturado', 100], ['calabacin', 200], ['aceite', 10]],
    steps: ['Mezcla carne, parmesano, huevo, ajo y perejil. Forma bolas.', 'Dóralas en aceite y añade el tomate con albahaca. 15 min.', 'Haz espirales de calabacín y saltéalas 2 min (no más, o se aguan).'] },
  { id: 'moussaka', name: 'Moussaka keto', cuisine: 'Griega', slots: ['comida', 'cena'], batch: true, minutes: 60,
    ing: [['berenjena', 200], ['ternera_picada', 160], ['tomate_triturado', 50], ['nata', 40], ['queso_curado', 25], ['aceite', 10]],
    steps: ['Asa la berenjena en láminas con aceite (20 min, 200 °C).', 'Sofríe la carne con canela, orégano y tomate.', 'Alterna capas berenjena-carne en una fuente.', 'Cubre con nata batida con queso rallado y gratina 20 min.'] },
  { id: 'bulgogi', name: 'Bulgogi de ternera con col salteada', cuisine: 'Coreana', slots: ['comida', 'cena'], batch: true, minutes: 25,
    ing: [['ternera_picada', 180], ['col', 150], ['salsa_soja', 20], ['aceite', 10], ['ajo', 5], ['huevo', 60]],
    steps: ['Saltea la carne a fuego fuerte con ajo, jengibre y soja.', 'Añade la col en tiras finas y saltea 4 min.', 'Unas gotas de aceite de sésamo y chile.', 'Corona con un huevo frito.'] },
  { id: 'kofta', name: 'Kofta de cordero con tzatziki', cuisine: 'Libanesa', slots: ['comida', 'cena'], batch: true, minutes: 30,
    ing: [['cordero', 180], ['yogur_griego', 80], ['pepino', 80], ['lechuga', 60], ['tomate', 60], ['tahini', 10]],
    steps: ['Mezcla el cordero picado con comino, cilantro, canela y ajo. Forma brochetas.', 'Plancha o horno 12-15 min.', 'Tzatziki: yogur, pepino rallado escurrido, ajo, menta.', 'Sirve con ensalada y un hilo de tahini.'] },
  { id: 'pollo-cajun', name: 'Pollo cajún con brócoli gratinado', cuisine: 'Americana', slots: ['comida', 'cena'], batch: true, minutes: 30,
    ing: [['pechuga', 200], ['brocoli', 200], ['queso_curado', 25], ['mantequilla', 15], ['nata', 20]],
    steps: ['Unta el pollo con pimentón, ajo en polvo, cayena y tomillo.', 'Plancha 6 min por lado.', 'Brócoli al vapor 5 min, cubre con nata y queso y gratina.'] },

  // ===== Cocina del día (rápidas) =====
  { id: 'salmon-esparragos', name: 'Salmón al horno con espárragos y mantequilla de limón', cuisine: 'Nórdica', slots: ['comida', 'cena'], batch: false, minutes: 20,
    ing: [['salmon', 180], ['esparrago', 150], ['mantequilla', 10], ['limon', 20]],
    steps: ['Horno a 200 °C. Salmón y espárragos en la bandeja con sal.', '12-14 min.', 'Funde la mantequilla con ralladura y zumo de limón y riega.'] },
  { id: 'gambas-ajillo', name: 'Gambas al ajillo con zoodles', cuisine: 'Española', slots: ['comida', 'cena'], batch: false, minutes: 15,
    ing: [['gambas', 200], ['calabacin', 200], ['aceite', 20], ['ajo', 10], ['parmesano', 10]],
    steps: ['Ajo laminado y guindilla en el aceite a fuego bajo.', 'Sube el fuego, añade las gambas 2 min.', 'Mezcla con las espirales de calabacín 1 min. Parmesano y perejil.'] },
  { id: 'ensalada-griega', name: 'Ensalada griega con pollo', cuisine: 'Griega', slots: ['comida', 'cena'], batch: false, minutes: 15,
    ing: [['pechuga', 160], ['lechuga', 80], ['tomate', 80], ['pepino', 80], ['feta', 40], ['aceitunas', 30], ['aceite', 15]],
    steps: ['Pollo a la plancha con orégano.', 'Trocea la verdura, añade feta y aceitunas.', 'Aliña con aceite, orégano y limón.'] },
  { id: 'burger', name: 'Smash burger sin pan con bacon y ensalada', cuisine: 'Americana', slots: ['cena'], batch: false, minutes: 15,
    ing: [['ternera_picada', 180], ['queso_curado', 20], ['panceta', 20], ['lechuga', 60], ['tomate', 50], ['pepino', 30]],
    steps: ['Dos bolas de carne, aplástalas fuerte en sartén muy caliente.', 'Vuelta a los 2 min, queso encima.', 'Bacon crujiente. Monta sobre hojas de lechuga con tomate y pepinillo.'] },
  { id: 'fajita-bowl', name: 'Fajita bowl de pollo con guacamole', cuisine: 'Mexicana', slots: ['comida', 'cena'], batch: false, minutes: 20,
    ing: [['muslo_pollo', 180], ['pimiento', 50], ['lechuga', 60], ['aguacate', 80], ['queso_curado', 15], ['aceite', 10], ['limon', 15]],
    steps: ['Pollo y pimiento en tiras con comino, pimentón y orégano, salteado fuerte.', 'Guacamole: aguacate, lima/limón, sal y cilantro.', 'Monta el bowl sobre lechuga y queso rallado.'] },
  { id: 'bacalao-pisto', name: 'Bacalao con pisto de calabacín', cuisine: 'Española', slots: ['comida', 'cena'], batch: false, minutes: 25,
    ing: [['bacalao', 200], ['calabacin', 120], ['pimiento', 40], ['tomate_triturado', 50], ['aceite', 20]],
    steps: ['Pisto: pimiento y calabacín en dados con aceite 10 min, añade tomate 5 min.', 'Bacalao a la plancha con piel 4 min por lado.', 'Sirve sobre el pisto.'] },
  { id: 'cerdo-soja', name: 'Lomo salteado con champiñones y soja', cuisine: 'China', slots: ['comida', 'cena'], batch: false, minutes: 15,
    ing: [['cerdo_lomo', 180], ['champinon', 120], ['col', 80], ['salsa_soja', 15], ['aceite', 12], ['ajo', 5]],
    steps: ['Lomo en tiras finas, a fuego muy fuerte 2 min. Reserva.', 'Saltea champiñón, col, ajo y jengibre.', 'Junta todo con la soja y un poco de sésamo.'] },

  // ===== Snacks =====
  { id: 'snack-almendra-queso', name: 'Almendras y queso curado', cuisine: 'Snack', slots: ['snack'], batch: false, minutes: 1,
    ing: [['almendra', 20], ['queso_curado', 30]], steps: ['Listo.'] },
  { id: 'snack-skyr', name: 'Skyr con crema de cacahuete', cuisine: 'Snack', slots: ['snack'], batch: false, minutes: 1,
    ing: [['skyr', 170], ['crema_cacahuete', 10]], steps: ['Mezcla y a comer.'] },
  { id: 'snack-atun', name: 'Atún con pepino y aceite', cuisine: 'Snack', slots: ['snack'], batch: false, minutes: 2,
    ing: [['atun_lata', 104], ['pepino', 80], ['aceite', 5]], steps: ['Dos latas de atún escurridas sobre pepino en rodajas, aceite y orégano.'] },
  { id: 'snack-huevos', name: 'Huevos duros con aceitunas', cuisine: 'Snack', slots: ['snack'], batch: true, minutes: 12,
    ing: [['huevo', 120], ['aceitunas', 30]], steps: ['Cuece una tanda de huevos 10 min y guárdalos en la nevera (5 días).'] },
]

export const REC = Object.fromEntries(RECIPES.map((r) => [r.id, r])) as Record<string, Recipe>

export function recipeMacros(r: Recipe, factor = 1): Macros {
  let kcal = 0, protein = 0, fat = 0, netCarbs = 0
  for (const [f, g] of r.ing) {
    const food = FOODS[f]
    const k = (g * factor) / 100
    kcal += food.kcal * k
    protein += food.p * k
    fat += food.f * k
    netCarbs += food.c * k
  }
  return { kcal: Math.round(kcal), protein: Math.round(protein), fat: Math.round(fat), netCarbs: Math.round(netCarbs * 10) / 10 }
}

export const sumMacros = (list: Macros[]): Macros =>
  list.reduce((a, b) => ({ kcal: a.kcal + b.kcal, protein: a.protein + b.protein, fat: a.fat + b.fat, netCarbs: Math.round((a.netCarbs + b.netCarbs) * 10) / 10 }), { kcal: 0, protein: 0, fat: 0, netCarbs: 0 })
