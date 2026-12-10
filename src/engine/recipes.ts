import type { Macros, MealSlot, PlannedMeal } from '../types'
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
  style?: CookStyle // si no se indica, sale de la cocina (cuisine)
  whatIs?: string // explicación corta para platos que no todo el mundo conoce
  carbs?: boolean // lleva hidratos de verdad (legumbre, arroz, pasta, pan): no apta para keto
}

// ===== Estilos de cocina =====
export type CookStyle = 'clasica' | 'internacional' | 'exotica'
export const STYLES: { id: CookStyle; icon: string; name: string; desc: string }[] = [
  { id: 'clasica', icon: '🥘', name: 'Clásica de casa', desc: 'Española y mediterránea: tortillas, pollo al ajillo, merluza, pisto…' },
  { id: 'internacional', icon: '🍝', name: 'Internacional conocida', desc: 'Italiana, americana y mexicana: lasaña, albóndigas, hamburguesa, fajitas…' },
  { id: 'exotica', icon: '🌶️', name: 'Exótica', desc: 'India, tailandesa, coreana, china y árabe: curry, tikka, bulgogi, kofta…' },
]
const CUISINE_STYLE: Record<string, CookStyle> = {
  Española: 'clasica', Vasca: 'clasica', Mediterránea: 'clasica', Casera: 'clasica', Griega: 'clasica', Andalusí: 'clasica', Nórdica: 'clasica', Brunch: 'clasica', Batch: 'clasica', Snack: 'clasica',
  Italiana: 'internacional', Americana: 'internacional', Mexicana: 'internacional', 'Tex-Mex': 'internacional',
  India: 'exotica', Tailandesa: 'exotica', Coreana: 'exotica', China: 'exotica', Libanesa: 'exotica', Magrebí: 'exotica', Japonesa: 'exotica', Turca: 'exotica',
}
export const styleOf = (r: Recipe): CookStyle => r.style ?? CUISINE_STYLE[r.cuisine] ?? 'internacional'
/** Dificultad: 1 sencilla (≤25 min y pocos pasos), 2 normal, 3 elaborada (más de 45 min) */
export const levelOf = (r: Recipe): 1 | 2 | 3 => (r.minutes <= 25 && r.steps.length <= 5 ? 1 : r.minutes <= 45 ? 2 : 3)
export const LEVELS = [
  { v: 1 as const, name: 'Sencillo', desc: 'Recetas de 25 min como mucho y pocos pasos' },
  { v: 2 as const, name: 'Me defiendo', desc: 'Hasta unos 45 min' },
  { v: 3 as const, name: 'Me encanta cocinar', desc: 'Sale todo, también lo elaborado' },
]

export const RECIPES: Recipe[] = [
  // ===== Desayunos =====
  { id: 'revuelto-aguacate', name: 'Revuelto con panceta y aguacate', cuisine: 'Brunch', slots: ['desayuno'], batch: false, minutes: 10,
    ing: [['huevo', 180], ['panceta', 30], ['aguacate', 75], ['mantequilla', 5], ['espinaca', 40]],
    steps: ['Corta la panceta en tiras y ponla en una sartén fría; enciende a fuego medio. En 4-5 min suelta su grasa y queda crujiente. Sácala y deja la grasa.', 'Echa las espinacas en esa misma grasa y remueve 1 minuto, hasta que se encojan. Sácalas también.', 'Bate los huevos con una pizca de sal. Baja el fuego al mínimo, añade la mantequilla y vierte los huevos.', 'Remueve despacio con espátula, arrastrando desde los bordes, 2-3 min. Retira cuando aún estén un poco brillantes: terminan de cuajarse en el plato.', 'Sirve con las espinacas, la panceta y el aguacate en láminas con sal y pimienta.'] },
  { id: 'shakshuka', name: 'Shakshuka con feta', whatIs: 'Huevos cocinados sobre una salsa de tomate y pimiento con comino. Como unos huevos a la flamenca.', cuisine: 'Magrebí', slots: ['desayuno', 'cena'], batch: false, minutes: 20,
    ing: [['huevo', 180], ['tomate_triturado', 120], ['pimiento', 40], ['feta', 30], ['aceite', 10], ['ajo', 5]],
    steps: ['En una sartén con tapa, calienta el aceite a fuego medio. Sofríe el ajo picado y el pimiento en tiras finas 5 min, hasta que el pimiento esté blando.', 'Añade una cucharadita de comino, una de pimentón dulce y un poco de picante si te gusta. Remueve 30 segundos para que suelten aroma.', 'Vierte el tomate triturado, sala y deja hervir suave 8 min, removiendo de vez en cuando, hasta que espese.', 'Con una cuchara haz huecos en la salsa y casca un huevo en cada uno. Tapa y cocina a fuego bajo 5-6 min: la clara cuajada y la yema líquida.', 'Desmiga el feta por encima y, si tienes, añade cilantro o perejil. Se come directamente de la sartén.'] },
  { id: 'yogur-bowl', name: 'Bowl de yogur griego, nueces y frutos rojos', cuisine: 'Mediterránea', slots: ['desayuno'], batch: false, minutes: 3,
    ing: [['yogur_griego', 100], ['skyr', 150], ['nuez', 20], ['frutos_rojos', 30], ['chia', 10]],
    steps: ['Mezcla en un bol el yogur griego con el skyr hasta que quede cremoso.', 'Añade los frutos rojos (si son congelados, sácalos 10 min antes o caliéntalos 30 s en el micro para que suelten jugo).', 'Trocea las nueces con las manos y repártelas por encima con la chía.', 'Opcional: canela y unas gotas de edulcorante o vainilla.'] },
  { id: 'tortilla-feta', name: 'Tortilla de espinacas y feta', cuisine: 'Griega', slots: ['desayuno', 'cena'], batch: true, minutes: 15,
    ing: [['huevo', 180], ['espinaca', 60], ['feta', 40], ['aceite', 8]],
    steps: ['Calienta la mitad del aceite en una sartén antiadherente de unos 20 cm. Saltea las espinacas 1-2 min hasta que se encojan y suelten el agua; escúrrelas.', 'Bate los huevos con sal y pimienta. Añade las espinacas y el feta desmigado.', 'Pon el resto del aceite en la sartén a fuego medio-bajo y vierte la mezcla. Cuaja 4-5 min sin tocar, hasta que los bordes estén firmes.', 'Da la vuelta con la ayuda de un plato y cocina 2 min más.', 'Para lote: haz una tortilla grande o varias, deja enfriar y corta en raciones. Se come fría o con 40 s de micro.'] },
  { id: 'chia-pudding', name: 'Pudding de chía, coco y cacao', cuisine: 'Batch', slots: ['desayuno', 'snack'], batch: true, minutes: 5,
    ing: [['chia', 30], ['leche_coco', 100], ['skyr', 120], ['cacao', 8], ['almendra', 10]],
    steps: ['En un bol, mezcla la leche de coco (agita bien la lata antes) con el skyr y el cacao hasta que no queden grumos.', 'Añade la chía y edulcorante al gusto. Remueve bien y espera 5 minutos.', 'Vuelve a remover: así la chía no se apelmaza en el fondo.', 'Reparte en tarros con tapa y deja en la nevera mínimo 4 h (mejor toda la noche).', 'Al servir, añade las almendras troceadas. Aguanta 4 días en la nevera.'] },

  { id: 'tortitas-almendra', name: 'Tortitas de almendra y queso crema', cuisine: 'Brunch', slots: ['desayuno'], batch: true, minutes: 15,
    ing: [['huevo', 120], ['queso_crema', 40], ['harina_almendra', 30], ['mantequilla', 8], ['frutos_rojos', 40]],
    steps: ['Bate los huevos con el queso crema hasta que no queden grumos. Añade la harina de almendra, una pizca de sal, canela y media cucharadita de levadura si tienes.', 'Deja reposar la masa 5 min: la harina de almendra absorbe líquido y espesa.', 'Calienta una sartén antiadherente a fuego medio-bajo con un poco de mantequilla. Echa cucharadas de masa (tortitas de unos 8 cm).', 'Cuando salgan burbujas y los bordes estén secos (2 min), dales la vuelta con cuidado y 1 min más. A fuego alto se queman antes de cuajar.', 'Sirve con los frutos rojos y el resto de la mantequilla. Para lote: se guardan 3 días en la nevera y se calientan 20 s en el micro.'] },
  { id: 'huevos-jamon', name: 'Huevos al plato con jamón y espárragos', cuisine: 'Española', slots: ['desayuno', 'cena'], batch: false, minutes: 15,
    ing: [['huevo', 120], ['jamon', 40], ['esparrago', 100], ['tomate_triturado', 60], ['aceite', 10]],
    steps: ['Precalienta el horno a 200 °C.', 'Saltea los espárragos cortados en trozos con la mitad del aceite 4 min a fuego medio-alto.', 'En una cazuelita de barro o fuente pequeña pon el tomate, los espárragos y el jamón en trozos.', 'Casca los huevos encima, riega con el resto del aceite y sala solo la clara (el jamón ya sala).', 'Hornea 8-10 min, hasta que la clara cuaje y la yema siga líquida. Sale muy caliente: deja 1 min antes de comer.'] },
  { id: 'salmon-crema', name: 'Salmón ahumado con queso crema y aguacate', cuisine: 'Nórdica', slots: ['desayuno'], batch: false, minutes: 5,
    ing: [['salmon_ahumado', 80], ['queso_crema', 40], ['aguacate', 75], ['pepino', 60], ['huevo', 60]],
    steps: ['Cuece el huevo 9 min en agua hirviendo, enfríalo en agua fría y pélalo (o usa uno cocido de la nevera).', 'Unta el queso crema en el plato o sobre rodajas gruesas de pepino, que hacen de "tostada".', 'Pon encima el salmón ahumado, el aguacate en láminas y el huevo en cuartos.', 'Termina con pimienta, eneldo si tienes y unas gotas de limón.'] },

  // ===== Lotes (comida/cena) =====
  { id: 'tikka', name: 'Pollo tikka masala con arroz de coliflor', whatIs: 'Pollo marinado en yogur y especias, en salsa de tomate y nata. Sabor suave y especiado, no pica.', cuisine: 'India', slots: ['comida', 'cena'], batch: true, minutes: 35,
    ing: [['muslo_pollo', 200], ['tomate_triturado', 60], ['nata', 40], ['yogur_griego', 30], ['coliflor', 150], ['mantequilla', 10], ['ajo', 5]],
    steps: ['Marinado: corta el pollo en dados de 3 cm. Mézclalo con el yogur, el ajo rallado, 1 cucharadita de garam masala, ½ de cúrcuma, ½ de comino y sal. Mínimo 15 min; si puedes, la noche anterior.', 'Funde la mantequilla en una cazuela a fuego medio-alto. Dora el pollo 5-6 min por tandas para que se tueste y no cueza.', 'Añade el tomate triturado, otra cucharadita de garam masala, pimentón y una pizca de chile. Baja el fuego y cocina 10 min tapado.', 'Termina con la nata, remueve y deja 2 min más. Prueba de sal.', 'Arroz de coliflor: ralla la coliflor (o tritúrala a golpes) y saltéala en una sartén caliente con un poco de aceite 5-6 min, hasta que esté tierna pero suelta.'] },
  { id: 'curry-rojo', name: 'Curry rojo tailandés de pollo y judías', whatIs: 'Guiso de pollo en leche de coco con pasta de curry rojo. Cremoso y algo picante (tú decides cuánta pasta).', cuisine: 'Tailandesa', slots: ['comida', 'cena'], batch: true, minutes: 25,
    ing: [['muslo_pollo', 200], ['leche_coco', 100], ['pasta_curry', 15], ['judia_verde', 100], ['pimiento', 30], ['salsa_soja', 10]],
    steps: ['Agita bien la lata de leche de coco. En un wok o cazuela a fuego medio, echa 3 cucharadas de la parte espesa y la pasta de curry. Fríe 1-2 min removiendo, hasta que huela intenso.', 'Sube el fuego, añade el pollo en tiras y dóralo 4 min, removiendo para que se impregne.', 'Agrega el resto de la leche de coco, las judías verdes en trozos y el pimiento en tiras. Hierve suave 10-12 min, hasta que las judías estén tiernas pero crujientes.', 'Ajusta con la salsa de soja y un chorrito de lima o limón. Si tienes albahaca o cilantro, añádelo al final.'] },
  { id: 'chili', name: 'Chili con carne sin alubias', whatIs: 'Guiso de carne picada con tomate, pimiento y especias mexicanas (comino, pimentón). Picante al gusto.', cuisine: 'Tex-Mex', slots: ['comida', 'cena'], batch: true, minutes: 40,
    ing: [['ternera_picada', 200], ['tomate_triturado', 80], ['pimiento', 40], ['calabacin', 80], ['queso_curado', 20], ['aguacate', 50]],
    steps: ['En una cazuela grande, dora la carne a fuego alto sin aceite, deshaciéndola con la cuchara, 6-7 min, hasta que no quede rosa.', 'Añade 1 cucharadita de comino, 1 de pimentón ahumado, 1 de orégano y chile al gusto. Remueve 1 min.', 'Incorpora el pimiento y el calabacín en dados pequeños, que hacen de alubias. Cocina 5 min.', 'Echa el tomate triturado, sal y un chorrito de agua. Tapa y deja a fuego lento 20 min, removiendo de vez en cuando.', 'Sirve con el queso rallado por encima y el aguacate en dados. Si es de lote, guarda el aguacate aparte y córtalo al servir.'] },
  { id: 'albondigas', name: 'Albóndigas en salsa con espaguetis de calabacín', cuisine: 'Italiana', slots: ['comida', 'cena'], batch: true, minutes: 40,
    ing: [['ternera_picada', 180], ['parmesano', 15], ['huevo', 20], ['tomate_triturado', 100], ['calabacin', 200], ['aceite', 10]],
    steps: ['En un bol, mezcla la carne con el parmesano, el huevo, 1 diente de ajo picado, perejil, sal y pimienta. Forma bolas del tamaño de una nuez (salen unas 6-8 por ración).', 'Dóralas en una cazuela con el aceite a fuego medio-alto, 5 min, girándolas para que se sellen por todos lados.', 'Añade el tomate triturado, albahaca u orégano y un poco de agua. Tapa y cocina 15 min a fuego bajo.', 'Espaguetis de calabacín: hazlos con espiralizador o pelador de juliana. Saltéalos 2 min en una sartén caliente, no más, o soltarán agua.', 'Para lote: guarda las albóndigas con salsa en un táper y el calabacín crudo aparte. Saltéalo cada día al servir.'] },
  { id: 'moussaka', name: 'Moussaka keto', style: 'internacional', whatIs: 'Pastel griego de capas de berenjena y carne picada gratinado, parecido a una lasaña sin pasta.', cuisine: 'Griega', slots: ['comida', 'cena'], batch: true, minutes: 60,
    ing: [['berenjena', 200], ['ternera_picada', 160], ['tomate_triturado', 50], ['nata', 40], ['queso_curado', 25], ['aceite', 10]],
    steps: ['Precalienta el horno a 200 °C. Corta la berenjena en láminas de 1 cm, úntalas con la mitad del aceite y sal. Ásalas en bandeja 20 min, hasta que estén doradas y blandas.', 'Mientras, sofríe la carne con el resto del aceite 6 min. Añade ½ cucharadita de canela, orégano, sal y el tomate. Cocina 10 min.', 'En una fuente, alterna capas: berenjena, carne, berenjena.', 'Bate la nata con la mitad del queso rallado (y un huevo si quieres más cuerpo) y cubre la fuente. Pon el resto del queso encima.', 'Hornea 20 min a 200 °C hasta que esté gratinado. Deja reposar 10 min antes de cortar en raciones.'] },
  { id: 'bulgogi', name: 'Bulgogi de ternera con col salteada', whatIs: 'Ternera salteada con soja, ajo y jengibre, típica de Corea. Sabor dulce-salado, como un salteado chino.', cuisine: 'Coreana', slots: ['comida', 'cena'], batch: true, minutes: 25,
    ing: [['ternera_picada', 180], ['col', 150], ['salsa_soja', 20], ['aceite', 10], ['ajo', 5], ['huevo', 60]],
    steps: ['Prepara la salsa: soja, ajo rallado, 1 cucharadita de jengibre rallado, unas gotas de aceite de sésamo y edulcorante al gusto.', 'Calienta el aceite en un wok a fuego muy alto. Dora la carne picada 4-5 min, deshaciéndola, hasta que tenga partes tostadas.', 'Añade la salsa y remueve 1 min.', 'Echa la col cortada muy fina y saltea 3-4 min. Tiene que quedar tierna pero con algo de mordida.', 'Fríe un huevo con la yema líquida y ponlo encima. Si es de lote, el huevo se hace en el momento cada día.'] },
  { id: 'kofta', name: 'Kofta de cordero con tzatziki', whatIs: 'Especie de albóndigas alargadas de cordero con comino, a la plancha. El tzatziki es una salsa fría de yogur y pepino.', cuisine: 'Libanesa', slots: ['comida', 'cena'], batch: true, minutes: 30,
    ing: [['cordero', 180], ['yogur_griego', 80], ['pepino', 80], ['lechuga', 60], ['tomate', 60], ['tahini', 10]],
    steps: ['Mezcla el cordero picado con 1 cucharadita de comino, 1 de cilantro molido, ½ de canela, ajo rallado, sal y perejil picado. Amasa 1 minuto para que ligue.', 'Forma 3-4 cilindros por ración alrededor de brochetas, o simplemente como salchichas alargadas.', 'Cocínalos a la plancha a fuego medio-alto 10-12 min girando, u hornea a 200 °C 15 min.', 'Tzatziki: ralla el pepino, escúrrelo apretando con las manos y mézclalo con el yogur, ajo, menta o eneldo, sal y un chorrito de limón.', 'Sirve con lechuga y tomate, y un hilo de tahini por encima. Para lote: las koftas aguantan 3 días; el tzatziki, 2.'] },
  { id: 'pollo-cajun', name: 'Pollo cajún con brócoli gratinado', cuisine: 'Americana', slots: ['comida', 'cena'], batch: true, minutes: 30,
    ing: [['pechuga', 200], ['brocoli', 200], ['queso_curado', 25], ['mantequilla', 15], ['nata', 20]],
    steps: ['Mezcla 1 cucharadita de pimentón, ½ de ajo en polvo, ½ de cebolla en polvo, tomillo, una pizca de cayena y sal. Unta bien el pollo con la mezcla.', 'Funde la mitad de la mantequilla en una sartén a fuego medio-alto y cocina el pollo 6 min por lado sin moverlo, para que se forme costra. Deja reposar 5 min antes de cortar.', 'Cuece el brócoli al vapor o en el micro (tapado, con un poco de agua) 4-5 min.', 'Pon el brócoli en una fuente, riega con la nata, cubre con el queso y el resto de la mantequilla, y gratina 5-8 min con el grill del horno.'] },

  // ===== Cocina del día (rápidas) =====
  { id: 'salmon-esparragos', name: 'Salmón al horno con espárragos y mantequilla de limón', cuisine: 'Nórdica', slots: ['comida', 'cena'], batch: false, minutes: 20,
    ing: [['salmon', 180], ['esparrago', 150], ['mantequilla', 10], ['limon', 20]],
    steps: ['Precalienta el horno a 200 °C. Corta la parte dura de los espárragos (se parte sola al doblarlos).', 'Coloca el salmón y los espárragos en una bandeja con papel, con sal, pimienta y un hilo de aceite.', 'Hornea 12-14 min: el salmón está listo cuando se separa en láminas y por dentro sigue jugoso.', 'Mientras, funde la mantequilla con la ralladura y el zumo de medio limón.', 'Riega el salmón y los espárragos con la mantequilla de limón al servir.'] },
  { id: 'gambas-ajillo', name: 'Gambas al ajillo con zoodles', cuisine: 'Española', slots: ['comida', 'cena'], batch: false, minutes: 15,
    ing: [['gambas', 200], ['calabacin', 200], ['aceite', 20], ['ajo', 10], ['parmesano', 10]],
    steps: ['Haz espirales con el calabacín y resérvalas sobre papel de cocina para que suelten agua.', 'En una sartén, pon el aceite con el ajo laminado y una guindilla a fuego BAJO. Que el ajo se haga despacio, 3 min, sin llegar a dorarse.', 'Sube el fuego, añade las gambas con sal y saltéalas 2 min, hasta que estén rosadas. No más, o quedan duras.', 'Añade el calabacín y remueve 1 minuto para que se impregne del aceite.', 'Sirve con el parmesano rallado y perejil picado.'] },
  { id: 'ensalada-griega', name: 'Ensalada griega con pollo', cuisine: 'Griega', slots: ['comida', 'cena'], batch: false, minutes: 15,
    ing: [['pechuga', 160], ['lechuga', 80], ['tomate', 80], ['pepino', 80], ['feta', 40], ['aceitunas', 30], ['aceite', 15]],
    steps: ['Sazona el pollo con sal, orégano y un poco de limón. Hazlo a la plancha a fuego medio-alto, 5-6 min por lado. Deja reposar y córtalo en tiras.', 'Trocea la lechuga, el tomate en gajos y el pepino en medias lunas.', 'Añade el feta en dados y las aceitunas.', 'Aliña con el aceite, orégano, sal y un chorrito de limón o vinagre. Pon el pollo encima.'] },
  { id: 'burger', name: 'Smash burger sin pan con bacon y ensalada', cuisine: 'Americana', slots: ['cena'], batch: false, minutes: 15,
    ing: [['ternera_picada', 180], ['queso_curado', 20], ['panceta', 20], ['lechuga', 60], ['tomate', 50], ['pepino', 30]],
    steps: ['Divide la carne en 2 bolas y sálalas por fuera.', 'Calienta una sartén de hierro o antiadherente a fuego MUY alto, sin aceite. Pon las bolas y aplástalas fuerte con una espátula hasta dejarlas finas (1 cm).', 'No las muevas en 2 minutos: así se forma la costra. Dales la vuelta, pon el queso encima y cocina 1 minuto más.', 'En la misma sartén, haz la panceta crujiente.', 'Monta en un plato sobre hojas grandes de lechuga con tomate, pepino o pepinillo y mostaza.'] },
  { id: 'fajita-bowl', name: 'Fajita bowl de pollo con guacamole', cuisine: 'Mexicana', slots: ['comida', 'cena'], batch: false, minutes: 20,
    ing: [['muslo_pollo', 180], ['pimiento', 50], ['lechuga', 60], ['aguacate', 80], ['queso_curado', 15], ['aceite', 10], ['limon', 15]],
    steps: ['Corta el pollo y el pimiento en tiras. Mézclalos con 1 cucharadita de comino, 1 de pimentón, orégano, ajo en polvo y sal.', 'Saltéalos con el aceite a fuego muy alto 6-8 min, hasta que el pollo se dore y el pimiento tenga puntas tostadas.', 'Guacamole: chafa el aguacate con un tenedor junto con el zumo de limón, sal y cilantro (y tomate o cebolla picados si quieres).', 'Monta el bowl: lechuga en la base, el salteado encima, el guacamole y el queso rallado.'] },
  { id: 'bacalao-pisto', name: 'Bacalao con pisto de calabacín', cuisine: 'Española', slots: ['comida', 'cena'], batch: false, minutes: 25,
    ing: [['bacalao', 200], ['calabacin', 120], ['pimiento', 40], ['tomate_triturado', 50], ['aceite', 20]],
    steps: ['Pisto: corta el pimiento y el calabacín en dados pequeños. Póchalos en una sartén con la mitad del aceite a fuego medio, 10 min.', 'Añade el tomate triturado y sal, y deja 5 min más a fuego bajo.', 'Seca bien el bacalao con papel. Ponlo con la piel hacia abajo en una sartén caliente con el resto del aceite, 4 min sin moverlo.', 'Dale la vuelta y cocina 2-3 min más, según el grosor.', 'Sirve el bacalao sobre el pisto.'] },
  { id: 'cerdo-soja', name: 'Lomo salteado con champiñones y soja', whatIs: 'Salteado rápido en sartén muy caliente, como en un restaurante chino.', cuisine: 'China', slots: ['comida', 'cena'], batch: false, minutes: 15,
    ing: [['cerdo_lomo', 180], ['champinon', 120], ['col', 80], ['salsa_soja', 15], ['aceite', 12], ['ajo', 5]],
    steps: ['Corta el lomo en tiras finas, mejor si está medio congelado. Mézclalo con la mitad de la soja.', 'Calienta el aceite en un wok a fuego máximo. Saltea el lomo 2 min y sácalo, para que no se seque.', 'En el mismo wok, saltea los champiñones laminados 3 min, hasta que se doren, y luego la col en tiras con el ajo y el jengibre, 2 min.', 'Vuelve a echar la carne, añade el resto de la soja y unas gotas de aceite de sésamo. Remueve 30 segundos y sirve.'] },

  { id: 'pollo-pesto', name: 'Pollo al pesto con calabacín y mozzarella', cuisine: 'Italiana', slots: ['comida', 'cena'], batch: true, minutes: 25,
    ing: [['pechuga', 170], ['pesto', 20], ['calabacin', 150], ['mozzarella', 40], ['tomate', 60], ['aceite', 5]],
    steps: ['Precalienta el horno a 200 °C. Corta el calabacín en medias lunas y el tomate en dados.', 'Abre las pechugas en filetes gruesos, sala y úntalas con el pesto por las dos caras.', 'En una fuente con el aceite pon el calabacín debajo y el pollo encima. Hornea 15 min.', 'Saca, reparte la mozzarella en trozos y el tomate por encima, y hornea 5 min más hasta que el queso se funda.', 'Para lote: guarda en táper con el calabacín debajo; se calienta 2 min en el micro.'] },
  { id: 'merluza-verde', name: 'Merluza en salsa verde con espárragos', cuisine: 'Vasca', slots: ['comida', 'cena'], batch: false, minutes: 20,
    ing: [['merluza', 200], ['esparrago', 100], ['aceite', 15], ['ajo', 5], ['gambas', 40]],
    steps: ['Seca la merluza con papel y sálala.', 'En una cazuela baja, calienta el aceite a fuego suave con el ajo picado, sin que se tueste (1-2 min).', 'Pon la merluza con la piel hacia arriba y añade medio vaso de agua o caldo de pescado y mucho perejil picado.', 'Mueve la cazuela en vaivén durante 4-5 min: la gelatina del pescado liga la salsa. Da la vuelta y añade las gambas 2 min más.', 'Mientras, haz los espárragos a la plancha con sal gruesa. Sirve la merluza con su salsa y los espárragos al lado.'] },
  { id: 'pavo-curry', name: 'Pavo al curry con coco y coliflor', whatIs: 'Pavo en salsa cremosa de leche de coco con curry en polvo del supermercado. Suave, no pica.', cuisine: 'India', slots: ['comida', 'cena'], batch: true, minutes: 30,
    ing: [['pavo', 180], ['leche_coco', 80], ['coliflor', 150], ['espinaca', 40], ['aceite', 10], ['cebolla', 30]],
    steps: ['Corta el pavo en dados y la coliflor en ramilletes pequeños. Pica la cebolla.', 'Sofríe la cebolla en el aceite 4 min. Añade 2 cucharaditas de curry en polvo, 1 de cúrcuma y una pizca de jengibre; remueve 30 s.', 'Dora el pavo 4 min a fuego alto, removiendo.', 'Añade la coliflor y la leche de coco con un poco de sal. Tapa y cocina 10-12 min a fuego medio, hasta que la coliflor esté tierna.', 'Apaga y mezcla las espinacas: se hacen con el calor en 1 minuto. Aguanta 3 días en nevera.'] },
  { id: 'lasana-calabacin', name: 'Lasaña de calabacín y carne', cuisine: 'Italiana', slots: ['comida', 'cena'], batch: true, minutes: 55,
    ing: [['ternera_picada', 150], ['calabacin', 180], ['tomate_triturado', 80], ['mozzarella', 40], ['parmesano', 10], ['aceite', 8], ['cebolla', 20]],
    steps: ['Corta el calabacín en láminas finas a lo largo (3-4 mm). Sálalas y déjalas 10 min sobre papel para que suelten agua; sécalas bien. Si no, la lasaña queda aguada.', 'Sofríe la cebolla picada en el aceite 4 min, añade la carne y dórala 6 min deshaciéndola. Añade el tomate, orégano, sal y pimienta y cocina 10 min.', 'Precalienta el horno a 190 °C. En una fuente alterna capas: calabacín, carne, un poco de mozzarella. Repite 2-3 veces.', 'Termina con mozzarella y parmesano y hornea 25 min, hasta que esté dorada.', 'Deja reposar 10 min antes de cortar, para que las capas se asienten. Se congela muy bien en raciones.'] },
  { id: 'sardinas-ensalada', name: 'Ensalada de sardinas, tomate y aguacate', cuisine: 'Mediterránea', slots: ['comida', 'cena'], batch: false, minutes: 10,
    ing: [['sardinas', 120], ['tomate', 120], ['aguacate', 75], ['rucula', 40], ['cebolla', 15], ['aceite', 10]],
    steps: ['Corta el tomate en gajos, el aguacate en dados y la cebolla en juliana muy fina (si pica, déjala 5 min en agua fría).', 'Pon la rúcula de base y reparte el tomate, el aguacate y la cebolla.', 'Escurre las sardinas y colócalas enteras encima: la espina se come y aporta calcio.', 'Aliña con el aceite, sal en escamas, pimienta y un chorrito de limón o vinagre.'] },
  { id: 'pollo-limon', name: 'Contramuslos al limón con judías verdes', cuisine: 'Mediterránea', slots: ['comida', 'cena'], batch: true, minutes: 40,
    ing: [['muslo_pollo', 230], ['judia_verde', 120], ['limon', 20], ['aceite', 12], ['ajo', 5]],
    steps: ['Precalienta el horno a 210 °C.', 'Mezcla en un bol el aceite, el zumo y la ralladura del limón, el ajo machacado, romero o tomillo, sal y pimienta. Embadurna bien el pollo.', 'Ponlo en una fuente con las judías verdes alrededor y riega con el resto del aliño.', 'Hornea 30-35 min, dando la vuelta a las judías a mitad, hasta que el pollo esté dorado y suelte jugo claro al pincharlo.', 'Para lote: guarda con su jugo para que no se seque al recalentar.'] },
  { id: 'crema-calabacin', name: 'Crema de calabacín con queso y huevo', cuisine: 'Casera', slots: ['cena'], batch: true, minutes: 25,
    ing: [['calabacin', 250], ['queso_crema', 40], ['huevo', 120], ['aceite', 10], ['cebolla', 15], ['parmesano', 10]],
    steps: ['Pica la cebolla y póchala en el aceite 5 min a fuego medio.', 'Añade el calabacín en trozos (con piel), sal y agua hasta casi cubrir. Cuece 12-15 min hasta que esté tierno.', 'Retira parte del agua si quieres la crema espesa, añade el queso crema y tritura hasta que quede fina.', 'Mientras, cuece los huevos 10 min y pélalos.', 'Sirve la crema con el huevo picado, el parmesano y un hilo de aceite. La crema aguanta 3 días; los huevos, mejor cocerlos al momento o tenerlos ya cocidos.'] },
  { id: 'pizza-keto', name: 'Pizza keto de masa de mozzarella', cuisine: 'Italiana', slots: ['cena'], batch: false, minutes: 30,
    ing: [['mozzarella', 120], ['harina_almendra', 40], ['huevo', 30], ['tomate_triturado', 40], ['jamon', 30], ['champinon', 40], ['rucula', 15]],
    steps: ['Precalienta el horno a 220 °C. Funde 80 g de la mozzarella en el micro en tandas de 30 s, removiendo, hasta que esté fundida del todo.', 'Mézclala enseguida con la harina de almendra y el huevo batido hasta formar una masa. Si se pega, mójate las manos.', 'Estírala entre dos papeles de horno hasta 0,5 cm. Quita el papel de arriba y hornea la base 8-10 min, hasta que esté dorada.', 'Saca, pon el tomate con orégano, el resto de la mozzarella, los champiñones laminados y el jamón. Hornea 5-6 min más.', 'Termina con la rúcula fresca por encima al sacarla.'] },
  { id: 'pinchos-morunos', name: 'Pinchos morunos con ensalada de pepino y yogur', cuisine: 'Andalusí', slots: ['comida', 'cena'], batch: false, minutes: 25,
    ing: [['cerdo_lomo', 180], ['yogur_griego', 60], ['pepino', 100], ['lechuga', 40], ['aceite', 10], ['ajo', 5]],
    steps: ['Corta el lomo en dados de 2-3 cm. Mézclalo con la mitad del aceite, el ajo machacado, 1 cucharadita de pimentón, ½ de comino, orégano y sal. Deja al menos 20 min (mejor la noche anterior).', 'Ensarta la carne en brochetas (si son de madera, ponlas antes 10 min en agua para que no se quemen).', 'Hazlas a la plancha muy caliente 8-10 min, girándolas, hasta que estén doradas por fuera y jugosas por dentro.', 'Ensalada: pepino en dados con el yogur, menta o eneldo, sal y el resto del aceite. Sirve con la lechuga.'] },

  // ===== Clásicos de casa (cocina española adaptada) =====
  { id: 'pollo-ajillo', name: 'Pollo al ajillo con ensalada', cuisine: 'Española', slots: ['comida', 'cena'], batch: true, minutes: 30,
    ing: [['muslo_pollo', 230], ['ajo', 10], ['aceite', 15], ['lechuga', 80], ['tomate', 80]],
    steps: ['Trocea el contramuslo en dados medianos y sálalo.', 'Calienta el aceite en una cazuela a fuego medio y dora el pollo por tandas, 8-10 min, hasta que esté dorado por fuera.', 'Añade los ajos laminados (o machacados con piel) y una hoja de laurel. Remueve 2 min sin que el ajo se queme.', 'Echa medio vaso de agua o caldo y un chorrito de vinagre o limón. Tapa y deja 10 min a fuego bajo, hasta que la salsa reduzca.', 'Sirve con la ensalada de lechuga y tomate. Para lote: el pollo aguanta 3 días; la ensalada, mejor al momento.'] },
  { id: 'pollo-pepitoria', name: 'Pollo en pepitoria (salsa de almendra y huevo)', cuisine: 'Española', slots: ['comida', 'cena'], batch: true, minutes: 40,
    ing: [['muslo_pollo', 220], ['almendra', 15], ['huevo', 50], ['cebolla', 40], ['aceite', 12], ['ajo', 5], ['judia_verde', 120]],
    steps: ['Cuece el huevo 10 min. Pela y separa la yema (la clara se pica para el final).', 'Dora el pollo troceado en el aceite 8 min y sácalo. En el mismo aceite, pocha la cebolla y el ajo picados 8 min a fuego medio.', 'Vuelve a echar el pollo, cubre a medias con agua o caldo y añade una pizca de azafrán o colorante. Cocina tapado 15 min.', 'Machaca en un mortero (o tritura) las almendras tostadas con la yema y un poco del caldo. Añádelo a la cazuela y remueve 3 min: la salsa espesa.', 'Sirve con la clara picada por encima y las judías verdes cocidas al lado.'] },
  { id: 'pollo-pimientos', name: 'Pollo asado con pimientos y cebolla', cuisine: 'Española', slots: ['comida', 'cena'], batch: true, minutes: 45,
    ing: [['muslo_pollo', 240], ['pimiento', 100], ['cebolla', 25], ['aceite', 12], ['ajo', 5]],
    steps: ['Precalienta el horno a 200 °C.', 'Pon en una fuente los pimientos en tiras gruesas y la cebolla en gajos. Riega con la mitad del aceite y sal.', 'Coloca encima el pollo salpimentado con pimentón, ajo picado y tomillo, y riega con el resto del aceite.', 'Hornea 35-40 min, dándole la vuelta a mitad, hasta que el pollo esté dorado y los pimientos blandos.', 'Para lote: guarda el pollo con las verduras y su jugo. Se calienta 2 min en el micro.'] },
  { id: 'pisto-huevo', name: 'Pisto con huevo y jamón', cuisine: 'Española', slots: ['comida', 'cena'], batch: true, minutes: 40,
    ing: [['calabacin', 150], ['berenjena', 80], ['pimiento', 50], ['tomate_triturado', 60], ['cebolla', 15], ['aceite', 15], ['huevo', 120], ['jamon', 40]],
    steps: ['Corta en dados pequeños la cebolla, el pimiento, la berenjena y el calabacín, por separado.', 'Pocha la cebolla y el pimiento en el aceite a fuego medio 10 min. Añade la berenjena 5 min y luego el calabacín 5 min más.', 'Echa el tomate triturado, sal y una pizca de comino. Cocina 10 min a fuego bajo, removiendo de vez en cuando.', 'Haz dos huecos, casca los huevos y tapa 4-5 min, hasta que la clara cuaje. Termina con el jamón en tiras.', 'Para lote: el pisto aguanta 4 días. Los huevos, mejor hacerlos el día que lo comes.'] },
  { id: 'berenjenas-rellenas', name: 'Berenjenas rellenas de carne gratinadas', cuisine: 'Española', slots: ['comida', 'cena'], batch: true, minutes: 50,
    ing: [['berenjena', 220], ['ternera_picada', 150], ['tomate_triturado', 40], ['cebolla', 15], ['queso_curado', 25], ['aceite', 8]],
    steps: ['Precalienta el horno a 200 °C. Corta las berenjenas por la mitad a lo largo, haz cortes en cuadrícula en la carne y ásalas boca abajo 20 min.', 'Vacía la pulpa con una cuchara dejando 1 cm pegado a la piel. Pica la pulpa.', 'Sofríe la cebolla en el aceite 5 min, añade la carne y dórala 6 min. Incorpora la pulpa y el tomate, sal y orégano, y cocina 8 min.', 'Rellena las berenjenas, cubre con el queso rallado y gratina 8-10 min.', 'Para lote: aguantan 3 días. Se calientan en el horno o 2 min en el micro.'] },
  { id: 'tortilla-calabacin', name: 'Tortilla de calabacín y cebolla', cuisine: 'Española', slots: ['desayuno', 'cena'], batch: true, minutes: 25,
    ing: [['huevo', 180], ['calabacin', 150], ['cebolla', 40], ['aceite', 15]],
    steps: ['Corta el calabacín en láminas finas y la cebolla en juliana.', 'Pocha ambos en una sartén con la mitad del aceite a fuego medio-bajo, 12-15 min, hasta que estén muy blandos y algo dorados. Escurre el aceite que sobre.', 'Bate los huevos con sal y mézclalos con la verdura. Deja reposar 2 min.', 'Calienta el resto del aceite en una sartén de 20 cm, vierte la mezcla y cuaja 3-4 min a fuego medio. Dale la vuelta con un plato y 2 min más.', 'Se come fría o templada. Aguanta 3 días en la nevera.'] },
  { id: 'huevos-rellenos', name: 'Huevos rellenos de atún con ensalada', cuisine: 'Española', slots: ['cena', 'snack'], batch: true, minutes: 20,
    ing: [['huevo', 180], ['atun_lata', 52], ['yogur_griego', 25], ['aceite', 8], ['lechuga', 60], ['tomate', 60]],
    steps: ['Cuece los huevos 10 min, pásalos a agua fría y pélalos.', 'Pártelos por la mitad y saca las yemas a un bol.', 'Mezcla las yemas con el atún escurrido, el yogur, el aceite, sal y unas gotas de limón hasta que quede una crema. Sustituye así a la mayonesa.', 'Rellena las claras con la mezcla y pon pimentón por encima.', 'Sirve con lechuga y tomate. Aguantan 2 días en la nevera, tapados.'] },
  { id: 'merluza-gallega', name: 'Merluza a la gallega con coliflor', cuisine: 'Española', slots: ['comida', 'cena'], batch: false, minutes: 25,
    ing: [['merluza', 220], ['coliflor', 180], ['aceite', 15], ['ajo', 5]],
    steps: ['Cuece la coliflor en ramilletes en agua con sal y una hoja de laurel, 8 min. Es la que sustituye a la patata.', 'En los últimos 5 min, añade la merluza al mismo agua, a fuego suave para que no se rompa.', 'Mientras, en una sartén pequeña calienta el aceite con el ajo laminado a fuego bajo hasta que se dore un poco. Aparta del fuego y añade una cucharadita de pimentón (dulce o picante) removiendo: se quema en segundos.', 'Escurre la merluza y la coliflor, colócalas en el plato y riega con la ajada.'] },
  { id: 'guiso-pavo', name: 'Guiso de pavo con champiñones y pimiento', cuisine: 'Casera', slots: ['comida', 'cena'], batch: true, minutes: 35,
    ing: [['pavo', 200], ['champinon', 120], ['pimiento', 40], ['tomate_triturado', 40], ['cebolla', 15], ['aceite', 15]],
    steps: ['Trocea el pavo en dados y dóralo en el aceite a fuego alto 4 min. Sácalo.', 'En la misma cazuela, pocha la cebolla y el pimiento picados 6 min. Añade los champiñones laminados y cocina 5 min hasta que suelten el agua.', 'Echa el tomate, pimentón, tomillo, sal y medio vaso de agua o caldo. Vuelve a poner el pavo.', 'Tapa y cocina 12 min a fuego bajo. El pavo se seca si se pasa: prueba un trozo a los 10 min.', 'Aguanta 3 días en la nevera y se congela bien.'] },
  { id: 'salpicon-marisco', name: 'Salpicón de marisco', cuisine: 'Española', slots: ['comida', 'cena'], batch: false, minutes: 15,
    ing: [['gambas', 200], ['pimiento', 40], ['cebolla', 10], ['pepino', 80], ['tomate', 60], ['aceite', 15]],
    steps: ['Cuece las gambas 2 min en agua hirviendo con sal (o usa gambas cocidas) y pásalas a agua con hielo.', 'Pica muy fino el pimiento (rojo y verde si tienes), la cebolla, el pepino y el tomate.', 'Prepara una vinagreta con el aceite, vinagre, sal y pimienta.', 'Mezcla todo con las gambas y deja en la nevera 10 min para que coja sabor. Se sirve frío.'] },
  { id: 'revuelto-champis', name: 'Revuelto de champiñones y jamón', cuisine: 'Española', slots: ['desayuno', 'cena'], batch: false, minutes: 12,
    ing: [['huevo', 180], ['champinon', 120], ['jamon', 30], ['aceite', 10], ['ajo', 5]],
    steps: ['Lamina los champiñones y saltéalos con el aceite y el ajo picado a fuego alto 5 min, hasta que se doren y se evapore el agua.', 'Añade el jamón en tiras y remueve 30 segundos.', 'Baja el fuego, echa los huevos batidos con poca sal y remueve despacio 2 min. Retira cuando aún estén jugosos.'] },

  // ===== Internacionales y exóticas sencillas (≤25 min) =====
  { id: 'carbonara-calabacin', name: 'Carbonara de espaguetis de calabacín', cuisine: 'Italiana', slots: ['comida', 'cena'], batch: false, minutes: 15,
    whatIs: 'La carbonara auténtica no lleva nata: la salsa se hace con huevo y queso. Aquí la pasta es calabacín en tiras.',
    ing: [['calabacin', 250], ['panceta', 50], ['huevo', 120], ['parmesano', 20]],
    steps: ['Haz tiras de calabacín con un espiralizador o un pelador. Bate los huevos con el parmesano y mucha pimienta negra.', 'Dora la panceta en tiras en una sartén sin aceite, 4-5 min, hasta que esté crujiente.', 'Añade el calabacín a la sartén y saltéalo 2 min, solo para templarlo.', 'Aparta la sartén del fuego, espera 30 segundos y echa el huevo removiendo rápido: con el calor residual se hace una crema. Si lo haces con el fuego encendido, sale revuelto.'] },
  { id: 'ensalada-cesar', name: 'Ensalada César con pollo', cuisine: 'Americana', slots: ['comida', 'cena'], batch: false, minutes: 15,
    ing: [['pechuga', 160], ['lechuga', 100], ['parmesano', 15], ['huevo', 60], ['yogur_griego', 30], ['aceite', 12], ['ajo', 3]],
    steps: ['Haz el pollo a la plancha con sal y pimienta, 5-6 min por lado. Deja reposar y córtalo en tiras.', 'Cuece el huevo 9 min y córtalo en cuartos.', 'Salsa: mezcla el yogur, el aceite, el ajo rallado, la mitad del parmesano, unas gotas de limón y mostaza, sal y pimienta.', 'Trocea la lechuga (mejor romana), mézclala con la salsa y pon encima el pollo, el huevo y el resto del parmesano.'] },
  { id: 'tacos-lechuga', name: 'Tacos de lechuga con carne', cuisine: 'Mexicana', slots: ['comida', 'cena'], batch: false, minutes: 20,
    ing: [['ternera_picada', 170], ['lechuga', 80], ['tomate', 60], ['aguacate', 60], ['queso_curado', 20], ['cebolla', 15]],
    steps: ['Dora la carne a fuego alto 6 min deshaciéndola. Añade 1 cucharadita de comino, 1 de pimentón, orégano, sal y un chorrito de agua; 2 min más.', 'Pica el tomate y la cebolla y mézclalos con sal y unas gotas de limón (pico de gallo).', 'Usa hojas grandes de lechuga como tortillas.', 'Rellena con la carne, el pico de gallo, el aguacate en dados y el queso rallado.'] },
  { id: 'huevos-rancheros', name: 'Huevos rancheros', cuisine: 'Mexicana', slots: ['desayuno', 'cena'], batch: false, minutes: 15,
    whatIs: 'Huevos fritos sobre una salsa de tomate y pimiento con un toque picante, con aguacate y queso.',
    ing: [['huevo', 180], ['tomate_triturado', 80], ['pimiento', 40], ['aguacate', 50], ['queso_curado', 15], ['aceite', 8]],
    steps: ['Sofríe el pimiento picado en el aceite 4 min. Añade el tomate, comino, pimentón y una pizca de chile. Cocina 5 min.', 'Haz huecos en la salsa, casca los huevos y tapa 4-5 min a fuego bajo.', 'Sirve con el aguacate en láminas y el queso rallado por encima.'] },
  { id: 'pollo-caprese', name: 'Pollo caprese con tomate y mozzarella', cuisine: 'Italiana', slots: ['comida', 'cena'], batch: false, minutes: 20,
    ing: [['pechuga', 170], ['mozzarella', 60], ['tomate', 120], ['rucula', 30], ['aceite', 12]],
    steps: ['Abre la pechuga en filetes finos, sálala y hazla a la plancha 3-4 min por lado.', 'Pon encima rodajas de tomate y de mozzarella, tapa la sartén 2 min para que el queso se funda.', 'Sirve sobre la rúcula con el aceite, orégano o albahaca y sal.'] },
  { id: 'pollo-teriyaki', name: 'Pollo teriyaki con brócoli', cuisine: 'Japonesa', slots: ['comida', 'cena'], batch: false, minutes: 20,
    whatIs: 'Pollo glaseado con salsa de soja, ajo y jengibre. Sabor dulce-salado; aquí sin el azúcar de la receta original.',
    ing: [['muslo_pollo', 220], ['salsa_soja', 20], ['brocoli', 150], ['aceite', 10], ['ajo', 5]],
    steps: ['Corta el pollo en dados. Mezcla la soja con el ajo rallado, jengibre rallado y edulcorante al gusto.', 'Dora el pollo en el aceite a fuego alto 6-7 min.', 'Añade la salsa y remueve 2 min hasta que reduzca y glasee el pollo.', 'Mientras, cuece el brócoli al vapor o en el micro 4 min. Sirve con semillas de sésamo si tienes.'] },
  { id: 'gambas-jengibre', name: 'Salteado de gambas con jengibre', cuisine: 'China', slots: ['comida', 'cena'], batch: false, minutes: 15,
    whatIs: 'Salteado rápido al wok, como en un restaurante chino, con ajo, jengibre y soja.',
    ing: [['gambas', 200], ['pimiento', 60], ['calabacin', 120], ['salsa_soja', 15], ['aceite', 12], ['ajo', 5]],
    steps: ['Corta el pimiento y el calabacín en tiras. Pica el ajo y ralla un trozo de jengibre.', 'Saltea las verduras en el aceite a fuego máximo 3 min.', 'Añade las gambas, el ajo y el jengibre y saltea 2 min, hasta que estén rosadas.', 'Echa la soja, remueve 30 segundos y sirve.'] },
  { id: 'curry-rapido', name: 'Curry rápido de pollo con espinacas', cuisine: 'India', slots: ['comida', 'cena'], batch: false, minutes: 20,
    whatIs: 'Pollo en salsa de tomate y nata con curry en polvo. Suave, no pica.',
    ing: [['pechuga', 180], ['nata', 40], ['espinaca', 120], ['tomate_triturado', 50], ['aceite', 10]],
    steps: ['Dora el pollo en dados en el aceite 5 min.', 'Añade 2 cucharaditas de curry en polvo y remueve 30 segundos.', 'Echa el tomate y la nata, sal y cocina 6 min a fuego bajo.', 'Mezcla las espinacas y apaga: se hacen con el calor en 1 minuto.'] },
  { id: 'cilbir', name: 'Huevos turcos con yogur (çılbır)', cuisine: 'Turca', slots: ['desayuno', 'cena'], batch: false, minutes: 10,
    whatIs: 'Huevos escalfados sobre yogur con ajo y mantequilla con pimentón. Un desayuno típico de Turquía.',
    ing: [['huevo', 120], ['yogur_griego', 150], ['mantequilla', 10], ['ajo', 3]],
    steps: ['Mezcla el yogur con el ajo rallado y sal, y extiéndelo en el plato.', 'Escalfa los huevos 3 min en agua hirviendo con un chorrito de vinagre (o fríelos si te resulta más fácil).', 'Funde la mantequilla con una cucharadita de pimentón (y una pizca de chile si te gusta).', 'Pon los huevos sobre el yogur y riega con la mantequilla.'] },
  { id: 'kebab-bowl', name: 'Kebab de pollo en bol', cuisine: 'Turca', slots: ['comida', 'cena'], batch: false, minutes: 20,
    whatIs: 'Lo de dentro de un kebab, sin el pan: pollo especiado con ensalada y salsa de yogur.',
    ing: [['muslo_pollo', 200], ['yogur_griego', 60], ['lechuga', 60], ['tomate', 60], ['pepino', 60], ['cebolla', 15], ['aceite', 10]],
    steps: ['Corta el pollo en tiras y mézclalo con el aceite, comino, pimentón, ajo en polvo, orégano y sal.', 'Saltéalo a fuego muy alto 6-8 min, hasta que tenga puntas tostadas.', 'Salsa: yogur con ajo rallado, sal y un poco de menta o eneldo.', 'Monta el bol con la ensalada, el pollo y la salsa por encima.'] },
  { id: 'ensalada-thai', name: 'Ensalada thai de cerdo y col', cuisine: 'Tailandesa', slots: ['comida', 'cena'], batch: false, minutes: 20,
    whatIs: 'Ensalada crujiente de col con carne salteada y aliño de soja, limón y cacahuete.',
    ing: [['cerdo_lomo', 170], ['col', 100], ['pepino', 80], ['salsa_soja', 15], ['limon', 15], ['aceite', 12], ['crema_cacahuete', 10]],
    steps: ['Corta el lomo en tiras finas y saltéalo con la mitad del aceite a fuego alto 3 min.', 'Corta la col muy fina y el pepino en bastones.', 'Aliño: mezcla la soja, el zumo de limón, la crema de cacahuete, el resto del aceite y un poco de agua.', 'Mezcla todo con la carne templada. Si tienes cilantro o menta, añádelo.'] },

  // ===== Con hidratos (solo dieta normal, y low-carb si la ración no pasa de 35 g) =====
  { id: 'avena-skyr', name: 'Avena con skyr, frutos rojos y nueces', cuisine: 'Mediterránea', slots: ['desayuno'], batch: false, minutes: 5, carbs: true,
    ing: [['avena', 50], ['skyr', 170], ['frutos_rojos', 60], ['nuez', 10]],
    steps: ['Mezcla la avena con el skyr y un chorrito de agua o leche. Si la prefieres caliente, calienta la avena con agua 1-2 min en el micro antes de mezclar.', 'Añade los frutos rojos y las nueces troceadas.', 'Opcional: canela. Se puede dejar preparada la noche anterior en un tarro (avena remojada).'] },
  { id: 'tostada-tomate-jamon', name: 'Tostadas integrales con tomate, aceite y jamón', cuisine: 'Española', slots: ['desayuno'], batch: false, minutes: 5, carbs: true,
    ing: [['pan_integral', 70], ['tomate', 80], ['aceite', 8], ['jamon', 40], ['huevo', 60]],
    steps: ['Tuesta el pan.', 'Ralla el tomate y ponlo encima con sal y el aceite.', 'Añade el jamón. Acompaña con un huevo cocido o a la plancha para sumar proteína.'] },
  { id: 'lentejas-pollo', name: 'Lentejas estofadas con pollo y verduras', cuisine: 'Española', slots: ['comida'], batch: true, minutes: 50, carbs: true,
    ing: [['lentejas', 70], ['muslo_pollo', 120], ['cebolla', 30], ['pimiento', 40], ['tomate_triturado', 40], ['aceite', 8], ['ajo', 5]],
    steps: ['Pocha la cebolla, el pimiento y el ajo picados en el aceite 8 min.', 'Añade el pollo en dados y dóralo 4 min. Echa una cucharadita de pimentón y el tomate.', 'Incorpora las lentejas (pardinas: no hace falta remojarlas), una hoja de laurel y agua hasta cubrir dos dedos. Sal.', 'Cuece a fuego lento 30-35 min, hasta que estén tiernas. Añade agua si se quedan secas.', 'Aguantan 4 días en la nevera y se congelan bien. Al día siguiente están más buenas.'] },
  { id: 'garbanzos-espinacas', name: 'Garbanzos con espinacas y bacalao', cuisine: 'Española', slots: ['comida', 'cena'], batch: true, minutes: 25, carbs: true,
    ing: [['garbanzos', 200], ['espinaca', 120], ['bacalao', 120], ['aceite', 12], ['ajo', 5]],
    steps: ['Dora el ajo laminado en el aceite a fuego suave. Añade una cucharadita de pimentón y, enseguida, las espinacas.', 'Cuando las espinacas se encojan (2 min), añade los garbanzos escurridos y un vaso de agua o caldo. Sal y comino.', 'Pon el bacalao en trozos encima, tapa y cocina 6-8 min a fuego bajo.', 'Remueve con cuidado para que el bacalao se desmigue un poco. Aguanta 3 días.'] },
  { id: 'arroz-pollo', name: 'Arroz integral con pollo y verduras', cuisine: 'Española', slots: ['comida'], batch: true, minutes: 45, carbs: true,
    ing: [['arroz_integral', 70], ['pechuga', 150], ['pimiento', 50], ['judia_verde', 60], ['tomate_triturado', 30], ['cebolla', 20], ['aceite', 10]],
    steps: ['Dora el pollo en dados en el aceite y sácalo.', 'Sofríe la cebolla, el pimiento y las judías 6 min. Añade el tomate y una pizca de pimentón o azafrán.', 'Echa el arroz, remueve 1 min y añade el triple de agua o caldo. Vuelve a poner el pollo y sala.', 'Cuece 30-35 min a fuego medio-bajo (el integral tarda más que el blanco). Deja reposar 5 min tapado.'] },
  { id: 'pasta-bolonesa', name: 'Pasta integral a la boloñesa', cuisine: 'Italiana', slots: ['comida', 'cena'], batch: true, minutes: 35, carbs: true,
    ing: [['pasta_integral', 75], ['ternera_picada', 130], ['tomate_triturado', 120], ['cebolla', 30], ['aceite', 5], ['parmesano', 10]],
    steps: ['Sofríe la cebolla picada en el aceite 5 min. Añade la carne y dórala 6 min deshaciéndola.', 'Echa el tomate, orégano, sal y pimienta. Cocina 15 min a fuego bajo.', 'Cuece la pasta en agua con sal el tiempo del paquete (suele ser 10-12 min).', 'Mezcla y sirve con el parmesano. Para lote: guarda la salsa y la pasta por separado.'] },
  { id: 'ensalada-garbanzos', name: 'Ensalada de garbanzos con atún', cuisine: 'Mediterránea', slots: ['comida', 'cena'], batch: false, minutes: 10, carbs: true,
    ing: [['garbanzos', 150], ['atun_lata', 80], ['tomate', 100], ['pepino', 80], ['cebolla', 15], ['aceite', 10]],
    steps: ['Escurre y enjuaga los garbanzos.', 'Pica el tomate, el pepino y la cebolla.', 'Mezcla todo con el atún escurrido y aliña con el aceite, vinagre, sal y comino o perejil.'] },
  { id: 'salmon-patata', name: 'Salmón al horno con patata y brócoli', cuisine: 'Nórdica', slots: ['comida', 'cena'], batch: false, minutes: 35, carbs: true,
    ing: [['salmon', 150], ['patata', 200], ['brocoli', 120], ['aceite', 6], ['limon', 15]],
    steps: ['Precalienta el horno a 200 °C. Corta la patata en rodajas finas, úntala con el aceite y sal, y hornéala 20 min.', 'Añade el salmón y el brócoli a la bandeja y hornea 12-14 min más.', 'Sirve con limón y pimienta.'] },
  { id: 'pollo-patatas', name: 'Pollo al horno con patatas y pimientos', cuisine: 'Española', slots: ['comida', 'cena'], batch: true, minutes: 50, carbs: true,
    ing: [['muslo_pollo', 200], ['patata', 200], ['pimiento', 80], ['cebolla', 30], ['aceite', 10]],
    steps: ['Precalienta el horno a 200 °C.', 'Pon en una fuente la patata en gajos, el pimiento y la cebolla. Riega con la mitad del aceite, sal y tomillo.', 'Coloca encima el pollo salpimentado con pimentón y el resto del aceite.', 'Hornea 40-45 min, dando la vuelta a mitad, hasta que todo esté dorado.'] },
  { id: 'wrap-pollo', name: 'Wrap integral de pollo con salsa de yogur', cuisine: 'Mexicana', slots: ['comida', 'cena'], batch: false, minutes: 15, carbs: true,
    ing: [['tortilla_trigo', 80], ['pechuga', 140], ['lechuga', 40], ['tomate', 60], ['yogur_griego', 40], ['aguacate', 40]],
    steps: ['Haz el pollo a la plancha en tiras con pimentón, comino y sal, 6-7 min.', 'Mezcla el yogur con ajo, limón y sal.', 'Calienta las tortillas 20 s en la sartén y rellena con lechuga, tomate, aguacate, pollo y salsa. Enrolla bien apretado.'] },

  // ===== Snacks =====
  { id: 'snack-almendra-queso', name: 'Almendras y queso curado', cuisine: 'Snack', slots: ['snack'], batch: false, minutes: 1,
    ing: [['almendra', 20], ['queso_curado', 30]], steps: ['Corta el queso en dados y acompáña con las almendras. Si lo preparas para llevar, ponlo en un táper pequeño.'] },
  { id: 'snack-skyr', name: 'Skyr con crema de cacahuete', cuisine: 'Snack', slots: ['snack'], batch: false, minutes: 1,
    ing: [['skyr', 170], ['crema_cacahuete', 10]], steps: ['Mezcla el skyr con la crema de cacahuete. Añade canela si te gusta.'] },
  { id: 'snack-atun', name: 'Atún con pepino y aceite', cuisine: 'Snack', slots: ['snack'], batch: false, minutes: 2,
    ing: [['atun_lata', 104], ['pepino', 80], ['aceite', 5]], steps: ['Escurre el atún, ponlo sobre el pepino en rodajas y añade aceite, orégano y pimienta.'] },
  { id: 'snack-huevos', name: 'Huevos duros con aceitunas', cuisine: 'Snack', slots: ['snack'], batch: true, minutes: 12,
    ing: [['huevo', 120], ['aceitunas', 30]], steps: ['Pon los huevos en agua hirviendo con cuidado y cuécelos 10 min.', 'Pásalos a agua fría 5 min y pélalos (o guárdalos con cáscara).', 'Aguantan 5 días en la nevera. Sírvelos con las aceitunas y sal en escamas.'] },
  { id: 'snack-jamon-queso', name: 'Rollitos de jamón y queso crema', cuisine: 'Snack', slots: ['snack'], batch: false, minutes: 3,
    ing: [['jamon', 45], ['queso_crema', 30], ['pepino', 50]], steps: ['Unta cada loncha de jamón con el queso crema, pon un bastón de pepino y enróllala. Se aguantan unidos sin palillo.'] },
  { id: 'snack-cabra-nueces', name: 'Queso de cabra con nueces', cuisine: 'Snack', slots: ['snack'], batch: false, minutes: 1,
    ing: [['queso_cabra', 40], ['nuez', 15]], steps: ['Corta el rulo en rodajas y acompáñalo con las nueces. Si tienes un minuto, unas gotas de aceite y pimienta negra por encima.'] },
]

export const REC = Object.fromEntries(RECIPES.map((r) => [r.id, r])) as Record<string, Recipe>

// Ingredientes de una comida planificada, con sustituciones aplicadas (gramos por ración base)
// Grasas añadidas que se recortan en low-carb y normal (la grasa de la propia carne o pescado no se toca)
export const ADDED_FATS = ['aceite', 'mantequilla', 'nata']

export function mealIng(m: PlannedMeal): [string, number, string?][] {
  // subs[f] = [alimento, gramos]: si el alimento es otro, es una sustitución; si es el mismo, solo cambia la cantidad
  const trim = (f: string, g: number) => (m.fatTrim && ADDED_FATS.includes(f) ? Math.round(g * (1 - m.fatTrim) * 10) / 10 : g)
  const base = REC[m.recipeId].ing.map(([f, g]): [string, number, string?] => (m.subs?.[f] ? (m.subs[f][0] === f ? [f, m.subs[f][1]] : [m.subs[f][0], m.subs[f][1], f]) : [f, trim(f, g)]))
  const added = (m.extras ?? []).map(([f, g]): [string, number, string?] => [f, g])
  return [...base, ...added].filter(([, g]) => g > 0) // 0 g = quitado: no aparece en la lista
}

// ===== Quitar, añadir y reajustar ingredientes de una comida =====
const kcalOf = (f: string, g: number) => (FOODS[f].kcal * g) / 100
const protOf = (f: string, g: number) => (FOODS[f].p * g) / 100
const roundG = (x: number) => (x >= 20 ? Math.round(x / 5) * 5 : Math.round(x * 10) / 10)

function ingRows(m: PlannedMeal) {
  return mealIng(m).map(([f, g, was]) => ({ f, g, key: was ?? f, extra: !was && (m.extras ?? []).some(([x]) => x === f) }))
}

/** Si se puede reajustar el resto al quitar un ingrediente: 'ok', 'protein' (es la fuente principal de proteína) o 'big' (habría que subir demasiado las demás cantidades) */
export function removalCheck(m: PlannedMeal, key: string): 'ok' | 'protein' | 'big' {
  const rows = ingRows(m)
  const target = rows.find((r) => r.key === key)
  if (!target) return 'ok'
  const totP = rows.reduce((a, r) => a + protOf(r.f, r.g), 0)
  if (totP > 0 && protOf(target.f, target.g) >= 0.4 * totP) return 'protein'
  const restK = rows.filter((r) => r !== target).reduce((a, r) => a + kcalOf(r.f, r.g), 0)
  if (restK <= 0) return 'big'
  if ((restK + kcalOf(target.f, target.g)) / restK > 1.6) return 'big'
  return 'ok'
}

/** Quita un ingrediente. Con reajustar, sube proporcionalmente el resto para no perder las kcal del ingrediente quitado. */
export function removeIng(m: PlannedMeal, key: string, reajustar: boolean): PlannedMeal {
  const rows = ingRows(m)
  const target = rows.find((r) => r.key === key)
  if (!target) return m
  const subs = { ...(m.subs ?? {}) }
  let extras = [...(m.extras ?? [])]
  if (target.extra) extras = extras.filter(([x]) => x !== target.f)
  else subs[key] = [key, 0]
  if (reajustar && removalCheck(m, key) === 'ok') {
    const rest = rows.filter((r) => r !== target)
    const restK = rest.reduce((a, r) => a + kcalOf(r.f, r.g), 0)
    const scale = (restK + kcalOf(target.f, target.g)) / restK
    for (const r of rest) {
      const ng = roundG(r.g * scale)
      if (r.extra) extras = extras.map(([x, g]) => (x === r.f ? [x, ng] as [string, number] : [x, g] as [string, number]))
      else subs[r.key] = [r.f, ng]
    }
  }
  return { ...m, subs, extras: extras.length ? extras : undefined }
}

/** Vuelve a poner un ingrediente quitado en su cantidad original */
export function restoreIng(m: PlannedMeal, key: string): PlannedMeal {
  const subs = { ...(m.subs ?? {}) }
  delete subs[key]
  return { ...m, subs }
}

/** Añade un alimento a la comida (gramos por ración base) */
export function addIng(m: PlannedMeal, food: string, grams: number): PlannedMeal {
  return { ...m, extras: [...(m.extras ?? []), [food, grams] as [string, number]] }
}
export function mealMacros(m: PlannedMeal): Macros {
  const plate = ingMacros(mealIng(m), m.factor)
  return m.side ? sumMacros([plate, ingMacros([[m.side[0], m.side[1]]], 1)]) : plate
}
export const sideMacros = (m: PlannedMeal): Macros | null => (m.side ? ingMacros([[m.side[0], m.side[1]]], 1) : null)

export function recipeMacros(r: Recipe, factor = 1): Macros {
  return ingMacros(r.ing, factor)
}

function ingMacros(ing: [string, number, string?][], factor: number): Macros {
  let kcal = 0, protein = 0, fat = 0, netCarbs = 0
  for (const [f, g] of ing) {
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
