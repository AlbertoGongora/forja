// Valores aproximados por 100 g (kcal, proteína, grasa, carbos netos).
// Fuente: tablas nutricionales estándar (BEDCA/USDA), redondeados.
export interface Food {
  name: string
  kcal: number
  p: number
  f: number
  c: number
  unit?: { label: string; g: number } // para la lista de la compra
  aisle: 'Carne y pescado' | 'Huevos y lácteos' | 'Fruta y verdura' | 'Despensa' | 'Frutos secos'
}

export const FOODS: Record<string, Food> = {
  muslo_pollo: { name: 'Contramuslo de pollo sin piel', kcal: 177, p: 24, f: 9, c: 0, aisle: 'Carne y pescado' },
  pechuga: { name: 'Pechuga de pollo', kcal: 120, p: 23, f: 2.6, c: 0, aisle: 'Carne y pescado' },
  ternera_picada: { name: 'Carne picada de ternera 15 %', kcal: 215, p: 19, f: 15, c: 0, aisle: 'Carne y pescado' },
  cerdo_lomo: { name: 'Lomo de cerdo', kcal: 160, p: 22, f: 8, c: 0, aisle: 'Carne y pescado' },
  panceta: { name: 'Panceta / bacon', kcal: 420, p: 13, f: 40, c: 1, aisle: 'Carne y pescado' },
  chorizo: { name: 'Chorizo', kcal: 455, p: 24, f: 38, c: 2, aisle: 'Carne y pescado' },
  salmon: { name: 'Salmón', kcal: 208, p: 20, f: 13, c: 0, aisle: 'Carne y pescado' },
  bacalao: { name: 'Bacalao fresco', kcal: 82, p: 18, f: 0.7, c: 0, aisle: 'Carne y pescado' },
  gambas: { name: 'Gambas peladas', kcal: 85, p: 20, f: 0.5, c: 0, aisle: 'Carne y pescado' },
  atun_lata: { name: 'Atún en aceite (escurrido)', kcal: 190, p: 26, f: 9, c: 0, unit: { label: 'lata', g: 52 }, aisle: 'Despensa' },
  cordero: { name: 'Cordero (pierna)', kcal: 230, p: 20, f: 16, c: 0, aisle: 'Carne y pescado' },
  huevo: { name: 'Huevos', kcal: 143, p: 12.6, f: 9.5, c: 0.7, unit: { label: 'ud', g: 60 }, aisle: 'Huevos y lácteos' },
  yogur_griego: { name: 'Yogur griego natural', kcal: 120, p: 5, f: 10, c: 4, aisle: 'Huevos y lácteos' },
  skyr: { name: 'Skyr natural', kcal: 63, p: 11, f: 0.2, c: 4, aisle: 'Huevos y lácteos' },
  queso_curado: { name: 'Queso curado', kcal: 400, p: 25, f: 33, c: 1, aisle: 'Huevos y lácteos' },
  mozzarella: { name: 'Mozzarella', kcal: 280, p: 22, f: 21, c: 2, aisle: 'Huevos y lácteos' },
  feta: { name: 'Queso feta', kcal: 265, p: 14, f: 21, c: 4, aisle: 'Huevos y lácteos' },
  parmesano: { name: 'Parmesano', kcal: 420, p: 36, f: 29, c: 3, aisle: 'Huevos y lácteos' },
  nata: { name: 'Nata para cocinar 35 %', kcal: 340, p: 2, f: 35, c: 3, aisle: 'Huevos y lácteos' },
  mantequilla: { name: 'Mantequilla', kcal: 717, p: 1, f: 81, c: 0, aisle: 'Huevos y lácteos' },
  aceite: { name: 'Aceite de oliva virgen extra', kcal: 884, p: 0, f: 100, c: 0, aisle: 'Despensa' },
  leche_coco: { name: 'Leche de coco (lata)', kcal: 197, p: 2, f: 21, c: 3, aisle: 'Despensa' },
  aguacate: { name: 'Aguacate', kcal: 160, p: 2, f: 15, c: 2, unit: { label: 'ud', g: 150 }, aisle: 'Fruta y verdura' },
  brocoli: { name: 'Brócoli', kcal: 34, p: 2.8, f: 0.4, c: 4, aisle: 'Fruta y verdura' },
  coliflor: { name: 'Coliflor', kcal: 25, p: 1.9, f: 0.3, c: 3, aisle: 'Fruta y verdura' },
  espinaca: { name: 'Espinacas', kcal: 23, p: 2.9, f: 0.4, c: 1.4, aisle: 'Fruta y verdura' },
  calabacin: { name: 'Calabacín', kcal: 17, p: 1.2, f: 0.3, c: 2.1, aisle: 'Fruta y verdura' },
  champinon: { name: 'Champiñones', kcal: 22, p: 3.1, f: 0.3, c: 2.3, aisle: 'Fruta y verdura' },
  pimiento: { name: 'Pimiento rojo', kcal: 31, p: 1, f: 0.3, c: 4, aisle: 'Fruta y verdura' },
  col: { name: 'Col / repollo', kcal: 25, p: 1.3, f: 0.1, c: 3.3, aisle: 'Fruta y verdura' },
  judia_verde: { name: 'Judía verde', kcal: 31, p: 1.8, f: 0.2, c: 4.3, aisle: 'Fruta y verdura' },
  esparrago: { name: 'Espárragos verdes', kcal: 20, p: 2.2, f: 0.1, c: 1.8, aisle: 'Fruta y verdura' },
  berenjena: { name: 'Berenjena', kcal: 25, p: 1, f: 0.2, c: 3, aisle: 'Fruta y verdura' },
  lechuga: { name: 'Lechuga / mezclum', kcal: 15, p: 1.4, f: 0.2, c: 1.5, aisle: 'Fruta y verdura' },
  pepino: { name: 'Pepino', kcal: 15, p: 0.7, f: 0.1, c: 3, aisle: 'Fruta y verdura' },
  tomate: { name: 'Tomate', kcal: 18, p: 0.9, f: 0.2, c: 2.7, aisle: 'Fruta y verdura' },
  cebolla: { name: 'Cebolla', kcal: 40, p: 1.1, f: 0.1, c: 7.6, aisle: 'Fruta y verdura' },
  ajo: { name: 'Ajo', kcal: 149, p: 6.4, f: 0.5, c: 31, unit: { label: 'diente', g: 5 }, aisle: 'Fruta y verdura' },
  limon: { name: 'Limón', kcal: 29, p: 1, f: 0.3, c: 6, unit: { label: 'ud', g: 100 }, aisle: 'Fruta y verdura' },
  frutos_rojos: { name: 'Frutos rojos (congelados)', kcal: 45, p: 1, f: 0.3, c: 7, aisle: 'Fruta y verdura' },
  almendra: { name: 'Almendras', kcal: 579, p: 21, f: 50, c: 9.5, aisle: 'Frutos secos' },
  nuez: { name: 'Nueces', kcal: 654, p: 15, f: 65, c: 7, aisle: 'Frutos secos' },
  chia: { name: 'Semillas de chía', kcal: 486, p: 17, f: 31, c: 8, aisle: 'Frutos secos' },
  crema_cacahuete: { name: 'Crema de cacahuete 100 %', kcal: 600, p: 25, f: 50, c: 12, aisle: 'Frutos secos' },
  aceitunas: { name: 'Aceitunas', kcal: 145, p: 1, f: 15, c: 0.5, aisle: 'Despensa' },
  tomate_triturado: { name: 'Tomate triturado', kcal: 32, p: 1.6, f: 0.3, c: 5, aisle: 'Despensa' },
  pasta_curry: { name: 'Pasta de curry rojo', kcal: 110, p: 2, f: 5, c: 12, aisle: 'Despensa' },
  salsa_soja: { name: 'Salsa de soja / tamari', kcal: 60, p: 10, f: 0, c: 5, aisle: 'Despensa' },
  cacao: { name: 'Cacao puro en polvo', kcal: 230, p: 20, f: 14, c: 20, aisle: 'Despensa' },
  harina_almendra: { name: 'Harina de almendra', kcal: 600, p: 21, f: 52, c: 10, aisle: 'Despensa' },
  tahini: { name: 'Tahini', kcal: 595, p: 17, f: 54, c: 9, aisle: 'Despensa' },
}
