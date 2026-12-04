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
}

export const RECIPES: Recipe[] = [
  // ===== Desayunos =====
  { id: 'revuelto-aguacate', name: 'Revuelto con panceta y aguacate', cuisine: 'Brunch', slots: ['desayuno'], batch: false, minutes: 10,
    ing: [['huevo', 180], ['panceta', 30], ['aguacate', 75], ['mantequilla', 5], ['espinaca', 40]],
    steps: ['Corta la panceta en tiras y ponla en una sartén fría; enciende a fuego medio. En 4-5 min suelta su grasa y queda crujiente. Sácala y deja la grasa.', 'Echa las espinacas en esa misma grasa y remueve 1 minuto, hasta que se encojan. Sácalas también.', 'Bate los huevos con una pizca de sal. Baja el fuego al mínimo, añade la mantequilla y vierte los huevos.', 'Remueve despacio con espátula, arrastrando desde los bordes, 2-3 min. Retira cuando aún estén un poco brillantes: terminan de cuajarse en el plato.', 'Sirve con las espinacas, la panceta y el aguacate en láminas con sal y pimienta.'] },
  { id: 'shakshuka', name: 'Shakshuka con feta', cuisine: 'Magrebí', slots: ['desayuno', 'cena'], batch: false, minutes: 20,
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
  { id: 'tikka', name: 'Pollo tikka masala con arroz de coliflor', cuisine: 'India', slots: ['comida', 'cena'], batch: true, minutes: 35,
    ing: [['muslo_pollo', 200], ['tomate_triturado', 60], ['nata', 40], ['yogur_griego', 30], ['coliflor', 150], ['mantequilla', 10], ['ajo', 5]],
    steps: ['Marinado: corta el pollo en dados de 3 cm. Mézclalo con el yogur, el ajo rallado, 1 cucharadita de garam masala, ½ de cúrcuma, ½ de comino y sal. Mínimo 15 min; si puedes, la noche anterior.', 'Funde la mantequilla en una cazuela a fuego medio-alto. Dora el pollo 5-6 min por tandas para que se tueste y no cueza.', 'Añade el tomate triturado, otra cucharadita de garam masala, pimentón y una pizca de chile. Baja el fuego y cocina 10 min tapado.', 'Termina con la nata, remueve y deja 2 min más. Prueba de sal.', 'Arroz de coliflor: ralla la coliflor (o tritúrala a golpes) y saltéala en una sartén caliente con un poco de aceite 5-6 min, hasta que esté tierna pero suelta.'] },
  { id: 'curry-rojo', name: 'Curry rojo tailandés de pollo y judías', cuisine: 'Tailandesa', slots: ['comida', 'cena'], batch: true, minutes: 25,
    ing: [['muslo_pollo', 200], ['leche_coco', 100], ['pasta_curry', 15], ['judia_verde', 100], ['pimiento', 30], ['salsa_soja', 10]],
    steps: ['Agita bien la lata de leche de coco. En un wok o cazuela a fuego medio, echa 3 cucharadas de la parte espesa y la pasta de curry. Fríe 1-2 min removiendo, hasta que huela intenso.', 'Sube el fuego, añade el pollo en tiras y dóralo 4 min, removiendo para que se impregne.', 'Agrega el resto de la leche de coco, las judías verdes en trozos y el pimiento en tiras. Hierve suave 10-12 min, hasta que las judías estén tiernas pero crujientes.', 'Ajusta con la salsa de soja y un chorrito de lima o limón. Si tienes albahaca o cilantro, añádelo al final.'] },
  { id: 'chili', name: 'Chili con carne sin alubias', cuisine: 'Tex-Mex', slots: ['comida', 'cena'], batch: true, minutes: 40,
    ing: [['ternera_picada', 200], ['tomate_triturado', 80], ['pimiento', 40], ['calabacin', 80], ['queso_curado', 20], ['aguacate', 50]],
    steps: ['En una cazuela grande, dora la carne a fuego alto sin aceite, deshaciéndola con la cuchara, 6-7 min, hasta que no quede rosa.', 'Añade 1 cucharadita de comino, 1 de pimentón ahumado, 1 de orégano y chile al gusto. Remueve 1 min.', 'Incorpora el pimiento y el calabacín en dados pequeños, que hacen de alubias. Cocina 5 min.', 'Echa el tomate triturado, sal y un chorrito de agua. Tapa y deja a fuego lento 20 min, removiendo de vez en cuando.', 'Sirve con el queso rallado por encima y el aguacate en dados. Si es de lote, guarda el aguacate aparte y córtalo al servir.'] },
  { id: 'albondigas', name: 'Albóndigas en salsa con espaguetis de calabacín', cuisine: 'Italiana', slots: ['comida', 'cena'], batch: true, minutes: 40,
    ing: [['ternera_picada', 180], ['parmesano', 15], ['huevo', 20], ['tomate_triturado', 100], ['calabacin', 200], ['aceite', 10]],
    steps: ['En un bol, mezcla la carne con el parmesano, el huevo, 1 diente de ajo picado, perejil, sal y pimienta. Forma bolas del tamaño de una nuez (salen unas 6-8 por ración).', 'Dóralas en una cazuela con el aceite a fuego medio-alto, 5 min, girándolas para que se sellen por todos lados.', 'Añade el tomate triturado, albahaca u orégano y un poco de agua. Tapa y cocina 15 min a fuego bajo.', 'Espaguetis de calabacín: hazlos con espiralizador o pelador de juliana. Saltéalos 2 min en una sartén caliente, no más, o soltarán agua.', 'Para lote: guarda las albóndigas con salsa en un táper y el calabacín crudo aparte. Saltéalo cada día al servir.'] },
  { id: 'moussaka', name: 'Moussaka keto', cuisine: 'Griega', slots: ['comida', 'cena'], batch: true, minutes: 60,
    ing: [['berenjena', 200], ['ternera_picada', 160], ['tomate_triturado', 50], ['nata', 40], ['queso_curado', 25], ['aceite', 10]],
    steps: ['Precalienta el horno a 200 °C. Corta la berenjena en láminas de 1 cm, úntalas con la mitad del aceite y sal. Ásalas en bandeja 20 min, hasta que estén doradas y blandas.', 'Mientras, sofríe la carne con el resto del aceite 6 min. Añade ½ cucharadita de canela, orégano, sal y el tomate. Cocina 10 min.', 'En una fuente, alterna capas: berenjena, carne, berenjena.', 'Bate la nata con la mitad del queso rallado (y un huevo si quieres más cuerpo) y cubre la fuente. Pon el resto del queso encima.', 'Hornea 20 min a 200 °C hasta que esté gratinado. Deja reposar 10 min antes de cortar en raciones.'] },
  { id: 'bulgogi', name: 'Bulgogi de ternera con col salteada', cuisine: 'Coreana', slots: ['comida', 'cena'], batch: true, minutes: 25,
    ing: [['ternera_picada', 180], ['col', 150], ['salsa_soja', 20], ['aceite', 10], ['ajo', 5], ['huevo', 60]],
    steps: ['Prepara la salsa: soja, ajo rallado, 1 cucharadita de jengibre rallado, unas gotas de aceite de sésamo y edulcorante al gusto.', 'Calienta el aceite en un wok a fuego muy alto. Dora la carne picada 4-5 min, deshaciéndola, hasta que tenga partes tostadas.', 'Añade la salsa y remueve 1 min.', 'Echa la col cortada muy fina y saltea 3-4 min. Tiene que quedar tierna pero con algo de mordida.', 'Fríe un huevo con la yema líquida y ponlo encima. Si es de lote, el huevo se hace en el momento cada día.'] },
  { id: 'kofta', name: 'Kofta de cordero con tzatziki', cuisine: 'Libanesa', slots: ['comida', 'cena'], batch: true, minutes: 30,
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
  { id: 'cerdo-soja', name: 'Lomo salteado con champiñones y soja', cuisine: 'China', slots: ['comida', 'cena'], batch: false, minutes: 15,
    ing: [['cerdo_lomo', 180], ['champinon', 120], ['col', 80], ['salsa_soja', 15], ['aceite', 12], ['ajo', 5]],
    steps: ['Corta el lomo en tiras finas, mejor si está medio congelado. Mézclalo con la mitad de la soja.', 'Calienta el aceite en un wok a fuego máximo. Saltea el lomo 2 min y sácalo, para que no se seque.', 'En el mismo wok, saltea los champiñones laminados 3 min, hasta que se doren, y luego la col en tiras con el ajo y el jengibre, 2 min.', 'Vuelve a echar la carne, añade el resto de la soja y unas gotas de aceite de sésamo. Remueve 30 segundos y sirve.'] },

  { id: 'pollo-pesto', name: 'Pollo al pesto con calabacín y mozzarella', cuisine: 'Italiana', slots: ['comida', 'cena'], batch: true, minutes: 25,
    ing: [['pechuga', 170], ['pesto', 20], ['calabacin', 150], ['mozzarella', 40], ['tomate', 60], ['aceite', 5]],
    steps: ['Precalienta el horno a 200 °C. Corta el calabacín en medias lunas y el tomate en dados.', 'Abre las pechugas en filetes gruesos, sala y úntalas con el pesto por las dos caras.', 'En una fuente con el aceite pon el calabacín debajo y el pollo encima. Hornea 15 min.', 'Saca, reparte la mozzarella en trozos y el tomate por encima, y hornea 5 min más hasta que el queso se funda.', 'Para lote: guarda en táper con el calabacín debajo; se calienta 2 min en el micro.'] },
  { id: 'merluza-verde', name: 'Merluza en salsa verde con espárragos', cuisine: 'Vasca', slots: ['comida', 'cena'], batch: false, minutes: 20,
    ing: [['merluza', 200], ['esparrago', 100], ['aceite', 15], ['ajo', 5], ['gambas', 40]],
    steps: ['Seca la merluza con papel y sálala.', 'En una cazuela baja, calienta el aceite a fuego suave con el ajo picado, sin que se tueste (1-2 min).', 'Pon la merluza con la piel hacia arriba y añade medio vaso de agua o caldo de pescado y mucho perejil picado.', 'Mueve la cazuela en vaivén durante 4-5 min: la gelatina del pescado liga la salsa. Da la vuelta y añade las gambas 2 min más.', 'Mientras, haz los espárragos a la plancha con sal gruesa. Sirve la merluza con su salsa y los espárragos al lado.'] },
  { id: 'pavo-curry', name: 'Pavo al curry con coco y coliflor', cuisine: 'India', slots: ['comida', 'cena'], batch: true, minutes: 30,
    ing: [['pavo', 180], ['leche_coco', 80], ['coliflor', 150], ['espinaca', 40], ['aceite', 10], ['cebolla', 30]],
    steps: ['Corta el pavo en dados y la coliflor en ramilletes pequeños. Pica la cebolla.', 'Sofríe la cebolla en el aceite 4 min. Añade 2 cucharaditas de curry en polvo, 1 de cúrcuma y una pizca de jengibre; remueve 30 s.', 'Dora el pavo 4 min a fuego alto, removiendo.', 'Añade la coliflor y la leche de coco con un poco de sal. Tapa y cocina 10-12 min a fuego medio, hasta que la coliflor esté tierna.', 'Apaga y mezcla las espinacas: se hacen con el calor en 1 minuto. Aguanta 3 días en nevera.'] },
  { id: 'lasana-calabacin', name: 'Lasaña de calabacín y carne', cuisine: 'Italiana', slots: ['comida', 'cena'], batch: true, minutes: 55,
    ing: [['ternera_picada', 150], ['calabacin', 180], ['tomate_triturado', 80], ['mozzarella', 40], ['parmesano', 10], ['aceite', 8], ['cebolla', 20]],
    steps: ['Corta el calabacín en láminas finas a lo largo (3-4 mm). Sálalas y déjalas 10 min sobre papel para que suelten agua; sécalas bien. Si no, la lasaña queda aguada.', 'Sofríe la cebolla picada en el aceite 4 min, añade la carne y dórala 6 min deshaciéndola. Añade el tomate, orégano, sal y pimienta y cocina 10 min.', 'Precalienta el horno a 190 °C. En una fuente alterna capas: calabacín, carne, un poco de mozzarella. Repite 2-3 veces.', 'Termina con mozzarella y parmesano y hornea 25 min, hasta que esté dorada.', 'Deja reposar 10 min antes de cortar, para que las capas se asienten. Se congela muy bien en raciones.'] },
  { id: 'sardinas-ensalada', name: 'Ensalada de sardinas, tomate y aguacate', cuisine: 'Mediterránea', slots: ['comida', 'cena'], batch: false, minutes: 10,
    ing: [['sardinas', 120], ['tomate', 120], ['aguacate', 75], ['rucula', 40], ['cebolla', 15], ['aceite', 10]],
    steps: ['Corta el tomate en gajos, el aguacate en dados y la cebolla en juliana muy fina (si pica, déjala 5 min en agua fría).', 'Pon la rúcula de base y reparte el tomate, el aguacate y la cebolla.', 'Escurre las sardinas y colócalas enteras encima: la espina se come y aporta calcio.', 'Aliña con el aceite, sal en escamas, pimienta y un chorrito de limón o vinagre.'] },
  { id: 'pollo-limon', name: 'Contramuslos al limón con judías verdes', cuisine: 'Mediterránea', slots: ['comida', 'cena'], batch: true, minutes: 40,
    ing: [['muslo_pollo', 220], ['judia_verde', 150], ['limon', 30], ['aceite', 10], ['ajo', 5]],
    steps: ['Precalienta el horno a 210 °C.', 'Mezcla en un bol el aceite, el zumo y la ralladura del limón, el ajo machacado, romero o tomillo, sal y pimienta. Embadurna bien el pollo.', 'Ponlo en una fuente con las judías verdes alrededor y riega con el resto del aliño.', 'Hornea 30-35 min, dando la vuelta a las judías a mitad, hasta que el pollo esté dorado y suelte jugo claro al pincharlo.', 'Para lote: guarda con su jugo para que no se seque al recalentar.'] },
  { id: 'crema-calabacin', name: 'Crema de calabacín con queso y huevo', cuisine: 'Casera', slots: ['cena'], batch: true, minutes: 25,
    ing: [['calabacin', 250], ['queso_crema', 40], ['huevo', 120], ['aceite', 10], ['cebolla', 30], ['parmesano', 10]],
    steps: ['Pica la cebolla y póchala en el aceite 5 min a fuego medio.', 'Añade el calabacín en trozos (con piel), sal y agua hasta casi cubrir. Cuece 12-15 min hasta que esté tierno.', 'Retira parte del agua si quieres la crema espesa, añade el queso crema y tritura hasta que quede fina.', 'Mientras, cuece los huevos 10 min y pélalos.', 'Sirve la crema con el huevo picado, el parmesano y un hilo de aceite. La crema aguanta 3 días; los huevos, mejor cocerlos al momento o tenerlos ya cocidos.'] },
  { id: 'pizza-keto', name: 'Pizza keto de masa de mozzarella', cuisine: 'Italiana', slots: ['cena'], batch: false, minutes: 30,
    ing: [['mozzarella', 120], ['harina_almendra', 40], ['huevo', 30], ['tomate_triturado', 40], ['jamon', 30], ['champinon', 40], ['rucula', 15]],
    steps: ['Precalienta el horno a 220 °C. Funde 80 g de la mozzarella en el micro en tandas de 30 s, removiendo, hasta que esté fundida del todo.', 'Mézclala enseguida con la harina de almendra y el huevo batido hasta formar una masa. Si se pega, mójate las manos.', 'Estírala entre dos papeles de horno hasta 0,5 cm. Quita el papel de arriba y hornea la base 8-10 min, hasta que esté dorada.', 'Saca, pon el tomate con orégano, el resto de la mozzarella, los champiñones laminados y el jamón. Hornea 5-6 min más.', 'Termina con la rúcula fresca por encima al sacarla.'] },
  { id: 'pinchos-morunos', name: 'Pinchos morunos con ensalada de pepino y yogur', cuisine: 'Andalusí', slots: ['comida', 'cena'], batch: false, minutes: 25,
    ing: [['cerdo_lomo', 180], ['yogur_griego', 60], ['pepino', 100], ['lechuga', 40], ['aceite', 10], ['ajo', 5]],
    steps: ['Corta el lomo en dados de 2-3 cm. Mézclalo con la mitad del aceite, el ajo machacado, 1 cucharadita de pimentón, ½ de comino, orégano y sal. Deja al menos 20 min (mejor la noche anterior).', 'Ensarta la carne en brochetas (si son de madera, ponlas antes 10 min en agua para que no se quemen).', 'Hazlas a la plancha muy caliente 8-10 min, girándolas, hasta que estén doradas por fuera y jugosas por dentro.', 'Ensalada: pepino en dados con el yogur, menta o eneldo, sal y el resto del aceite. Sirve con la lechuga.'] },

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
export function mealIng(m: PlannedMeal): [string, number, string?][] {
  // subs[f] = [alimento, gramos]: si el alimento es otro, es una sustitución; si es el mismo, solo cambia la cantidad
  return REC[m.recipeId].ing.map(([f, g]) => (m.subs?.[f] ? (m.subs[f][0] === f ? [f, m.subs[f][1]] : [m.subs[f][0], m.subs[f][1], f]) : [f, g]))
}
export function mealMacros(m: PlannedMeal): Macros {
  return ingMacros(mealIng(m), m.factor)
}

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
