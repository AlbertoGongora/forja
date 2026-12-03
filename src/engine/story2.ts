// «Las Cuatro Llamas» · Actos II, III y IV (capítulo 4 al final, nivel 13 → 99)
import { BRANN, HERALDO, ILSE, KAIA, N, S, TOR, VELKAN, YO, flame, type Chapter, type Choice, type Ctx, type Line, type Scene } from './story-kit'

const sc = (lines: (c: Ctx) => Line[], rest: { next?: string; choices?: Choice[]; end?: boolean } = {}): Scene => ({ lines, ...rest })

function ch(id: string, num: string, title: string, minLevel: number, trophies: number, xp: number, scenes: Record<string, Scene>, memory?: string): Chapter {
  return {
    id, num, title, xp, start: 'a', scenes, memory, minLevel,
    unlock: (c) => c.level >= minLevel && c.trophies >= trophies,
    requirement: `Nivel ${minLevel}${trophies ? ` y ${trophies} jefes derrotados` : ''}`,
  }
}

const strong = (c: Ctx) => c.stats.FUE + c.stats.VIT + c.stats.DEF + c.stats.ESP
const allLit = (c: Ctx) => Math.min(c.stats.FUE, c.stats.VIT, c.stats.DEF, c.stats.ESP)

// ═══════════════════════════ ACTO I (final) ═══════════════════════════
const CAP4 = ch('cap4', 'Capítulo 4', 'Quien apagó la primera Llama', 13, 3, 300, {
  a: sc((c) => [
    N('De vuelta en Ascua, Brann cierra la forja por dentro. Es la primera vez que la ves cerrada.'),
    S(BRANN, 'Hace años existía la Orden de la Llama. Guardianes de los cuatro braseros. Yo era su maestro herrero.'),
    S(BRANN, `Y tú, ${c.name}, eras su ${c.g('campeón', 'campeona')}. La única persona capaz de encender las cuatro a la vez.`),
    N('Algo encaja dentro de ti con un chasquido, como una articulación que vuelve a su sitio.'),
  ], { next: 'b' }),
  b: sc(() => [
    S(BRANN, 'Pero el cansancio no avisa. Un día dejaste de venir. Luego otro. La Inercia te encontró en el Camino Gris y empezó a entrar en ti.'),
    S(BRANN, 'No quería solo convertirte en piedra. Quería usarte. Tu fuego era tan grande que, si se lo quedaba, el mundo entero se apagaría contigo dentro.'),
    S(BRANN, 'Había una sola forma de impedirlo.'),
    N('Brann se mira las manos, las mismas que te despertaron.'),
    S(BRANN, 'Yo apagué la primera Llama. Ahogué el Hierro con mis propias manos para que la Inercia no pudiera llevárselo a través de ti.'),
    S(BRANN, 'Por eso te volviste piedra en vez de… otra cosa. Te condené para salvarte.'),
  ], {
    choices: [
      { label: 'Me salvaste. Gracias.', next: 'c1', set: 'perdonaste' },
      { label: 'Me dejaste años en la piedra.', next: 'c2', set: 'rencor' },
    ],
  }),
  c1: sc(() => [S(BRANN, '…Llevo años ensayando esta conversación. En ninguna versión me dabas las gracias.'), N('El viejo herrero se ríe y llora a la vez. Esa noche duerme por primera vez sin el martillo en la mano.')], { next: 'd' }),
  c2: sc(() => [S(BRANN, 'Lo sé. Y tienes derecho. Solo te pido una cosa: no me perdones ahora. Perdóname cuando las cuatro ardan.'), N('Asientes. No sabes si podrás.')], { next: 'd' }),
  d: sc((c) => [
    S(ILSE, 'Brann… si te quedan secretos, este es el momento.'),
    S(BRANN, 'Uno. El Heraldo no siempre fue el Heraldo. Antes tenía nombre. Y lo dije muchas veces en esta forja.'),
    N(`Fuera, el brasero del Hierro ${flame(c.stats.FUE + 10)}. Por primera vez desde que despertaste, sientes que la historia es tuya.`),
  ], { end: true }),
}, 'Brann llorando sobre un brasero apagado. Tú, de piedra, mirándolo sin poder moverte.')

// ═══════════════════════════ ACTO II ═══════════════════════════
const CAP5 = ch('cap5', 'Capítulo 5', 'Alas de hierro', 16, 3, 300, {
  a: sc(() => [
    N('Bajo la forja hay un hangar que nadie del pueblo conoce. Dentro duerme una nave de madera y latón, con velas plegadas como alas.'),
    S(BRANN, 'La Brasa. La nave de la Orden. Con ella llevábamos fuego de un brasero a otro por todo el mundo.'),
    S(BRANN, 'Las otras tres Llamas no están solo aquí. Cada una tiene un templo madre lejos de Ascua. Si los generales de la Inercia los tienen, aquí solo ardemos de prestado.'),
  ], { next: 'b' }),
  b: sc((c) => [
    S(ILSE, 'Necesita un núcleo encendido para volar. Y piezas. Muchas piezas.'),
    c.sessions >= 30
      ? N(`Pasas días cargando vigas y remachando planchas. ${c.sessions} sesiones de entreno después, tu cuerpo ya no protesta: trabaja.`)
      : N('Pasas días cargando vigas. Te duelen hasta las pestañas. Pero cada día cargas un poco más.'),
    N('Al séptimo día, Brann coloca una brasa del Hierro en el núcleo. La nave tose, tiembla… y se eleva.'),
  ], {
    choices: [
      { label: 'Ilse, ven con nosotros', next: 'c1', set: 'ilse_grupo' },
      { label: 'Ilse, protege Ascua', next: 'c2', set: 'ilse_ascua' },
    ],
  }),
  c1: sc(() => [S(ILSE, 'Pensaba que nunca me lo pedirías. Ya tenía la mochila hecha.'), N('Ilse sube a bordo con una caja de hierbas y una sonrisa que no le habías visto nunca.')], { next: 'd' }),
  c2: sc(() => [S(ILSE, 'Alguien tiene que cuidar los braseros mientras no estáis.'), N('Ilse se despide desde la plaza. Brann suspira: «Volverá. Esa chica siempre vuelve».')], { next: 'd' }),
  d: sc(() => [N('Ascua se hace pequeña bajo vuestros pies. Por primera vez ves el mundo desde arriba: mitad verde, mitad gris.'), S(BRANN, 'Cada mancha gris es un pueblo que dejó de moverse. Rumbo al mar.')], { end: true }),
})

const CAP6 = ch('cap6', 'Capítulo 6', 'Puerto Salitre', 19, 4, 300, {
  a: sc(() => [
    N('Puerto Salitre debería oler a sal y a fiesta. Huele a nada. Los barcos están amarrados con las velas a medio izar desde hace meses.'),
    N('En el muelle, una chica con arco discute a gritos con un pescador que no se mueve.'),
    S(KAIA, '¡MAÑANA, siempre mañana! ¡Llevas cuatro meses diciendo que mañana zarpas!'),
    N('El pescador sonríe con los ojos vacíos. Tiene los pies de piedra hasta los tobillos.'),
  ], { next: 'b' }),
  b: sc(() => [
    S(KAIA, '¿Y vosotros quiénes sois? ¿Más turistas del fin del mundo?'),
    S(BRANN, 'Somos la Orden de la Llama. Lo que queda de ella.'),
    S(KAIA, 'Ja. La Orden. Mi abuela decía que no existíais.'),
    N('Una ola enorme se levanta en la bahía. Dentro, algo largo y azul se enrosca: el Leviatán del Mañana, general de la Inercia.'),
  ], {
    choices: [
      { label: 'Luchar junto a Kaia', next: 'c1', set: 'kaia_luchaste' },
      { label: 'Evacuar el muelle primero', next: 'c2', set: 'kaia_evacuaste' },
    ],
  }),
  c1: sc((c) => [
    N(`Kaia dispara y tú cargas. ${c.stats.VIT >= 25 ? 'Aguantas el ritmo sin pestañear: el cardio de los martes da sus frutos.' : 'Acabas sin aliento, pero aguantas.'}`),
    S(KAIA, 'No está mal para una leyenda que no existe.'),
  ], { next: 'd' }),
  c2: sc(() => [N('Cargas con el pescador de piedra a cuestas hasta tierra firme. Kaia te mira raro.'), S(KAIA, 'Nadie se para a salvar a los que ya se rindieron. Nadie.')], { next: 'd' }),
  d: sc(() => [
    N('El Leviatán se hunde, herido. En el templo del puerto, una brasa azul del Aliento vuelve a respirar.'),
    S(KAIA, 'Mi hermano lleva medio año de piedra en el Camino Gris. Si de verdad podéis despertar gente… me apunto.'),
    N('Kaia se une al grupo.'),
  ], { end: true }),
}, 'El olor del mar. Tú corriendo por la orilla sin pensar en parar.')

const CAP7 = ch('cap7', 'Capítulo 7', 'La Biblioteca Hundida', 22, 5, 300, {
  a: sc(() => [
    N('Bajo el lago Velo yace la biblioteca de la Orden, medio inundada. La Brasa flota sobre ella como una lámpara.'),
    S(KAIA, 'Si hay que bucear para leer, yo me quedo vigilando.'),
    N('Entre estanterías podridas encuentras un registro de miembros. Tu nombre aparece en letras doradas.'),
    N('Dos líneas más abajo, otro nombre, tachado con tanta fuerza que ha rasgado el pergamino: VELKAN, sanador mayor.'),
  ], { next: 'b' }),
  b: sc(() => [
    S(BRANN, 'Velkan. El mejor sanador que vi nunca. Curaba fracturas con las manos y fiebres con la voz.'),
    S(BRANN, 'Pero hubo algo que no pudo curar. Su hija. Una enfermedad lenta. La vio sufrir cada día, cada movimiento le dolía.'),
    S(BRANN, 'Cuando ella se fue, Velkan dijo algo que nunca olvidaré: «Si moverse duele, el mundo estaría mejor quieto».'),
  ], { next: 'c' }),
  c: sc((c) => [
    N('En el último estante, un diario con su letra. Las últimas páginas solo repiten una frase.'),
    N('«Sin movimiento no hay dolor. Sin dolor no hay pérdida.»'),
    c.injuries.length ? YO(c, 'Sé lo que es que te duela al moverte. Pero quedarme quieto me dolió más.') : YO(c, 'Quería salvar a la gente del dolor… y la ha convertido en piedra.'),
    S(BRANN, 'Velkan es el Heraldo. O lo que queda de él.'),
  ], { end: true }),
}, 'Un hombre de túnica blanca vendándote la rodilla. Sonríe: «Despacio no es lo mismo que parado».')

const CAP8 = ch('cap8', 'Capítulo 8', 'El desierto de los Relojes', 25, 6, 350, {
  a: sc(() => [
    N('Cruzáis el desierto de Arenahora, donde miles de relojes de arena sobresalen de las dunas. Ninguno deja caer un grano.'),
    S(KAIA, 'Aquí el tiempo se ha rendido. Qué asco de sitio.'),
    N('En el centro se alza el templo madre del Aliento. Para entrar hay que correr la Senda: una vuelta completa al templo antes de que el sol se mueva.'),
  ], { next: 'b' }),
  b: sc((c) => [
    c.stats.VIT >= 30
      ? N('Corres. No como antes, cuando corrías huyendo del cansancio, sino a tu ritmo, con la respiración ordenada. La Senda se ilumina bajo tus pies.')
      : N('Corres, jadeas, caminas, vuelves a correr. No eres el más rápido del mundo, pero no te detienes. La Senda se ilumina, despacio, bajo tus pies.'),
    N('Los relojes de arena empiezan a gotear. Uno. Diez. Cien.'),
    S(BRANN, 'El Aliento no premia la velocidad. Premia no parar.'),
  ], {
    choices: [
      { label: 'Esperar a Brann, que va despacio', next: 'c1', set: 'esperaste_brann' },
      { label: 'Llegar primero al altar', next: 'c2' },
    ],
  }),
  c1: sc(() => [N('Vuelves sobre tus pasos y caminas junto al viejo herrero los últimos metros. Llegáis juntos.'), S(BRANN, 'Hace años yo te esperaba a ti. Ahora es al revés. Me gusta más así.')], { next: 'd' }),
  c2: sc(() => [N('Llegas al altar y enciendes la brasa. Cuando te giras, Brann aún sube la cuesta, con la mano en el pecho.'), N('No le das importancia. Más tarde la tendrá.')], { next: 'd' }),
  d: sc((c) => [N(`El templo del Aliento ${flame(c.stats.VIT + 10)}. Por todo el desierto los relojes vuelven a contar.`)], { end: true }),
})

const CAP9 = ch('cap9', 'Capítulo 9', 'El Muro de Tor', 28, 7, 350, {
  a: sc(() => [
    N('Las montañas de Peñagrís esconden el templo del Muro, una fortaleza tallada en roca viva.'),
    N('En la puerta os espera un anciano con los brazos como troncos.'),
    S(TOR, 'Tor, guardián del Muro. Cuarenta años aquí. Ni un paso atrás.'),
    S(TOR, 'Pero mírame las rodillas. Mírame la espalda. Llevo tanto tiempo sin ceder que ya no puedo doblarme.'),
  ], { next: 'b' }),
  b: sc((c) => [
    S(TOR, 'El Muro no es dureza, muchacho. Es saber cuándo ceder para no romperse. Eso lo olvidé.'),
    c.injuries.length
      ? N(`Te descubres enseñándole a Tor tus ejercicios de movilidad: los mismos que hiciste por ${c.injuries[0]}. El viejo resopla, se queja… y sonríe.`)
      : N('Te descubres enseñándole a Tor tus estiramientos. El viejo resopla, se queja… y sonríe.'),
    c.stats.DEF >= 30 ? N('Tu cuerpo ya no cruje. Ahora sabe moverse.') : N('Tu propio cuerpo también tiene que aprender. Pero ya no te da miedo.'),
  ], {
    choices: [
      { label: 'Pedir a Tor que venga', next: 'c1', set: 'tor_grupo' },
      { label: 'Dejar a Tor guardando el Muro', next: 'c2', set: 'tor_muro' },
    ],
  }),
  c1: sc(() => [S(TOR, '¿Yo? ¿Con estas rodillas? …Vale. Pero si me caigo, me levantáis vosotros.'), N('Tor se une al grupo.')], { next: 'd' }),
  c2: sc(() => [S(TOR, 'Alguien tiene que sujetar este monte. Pero ahora sabré cuándo sentarme.')], { next: 'd' }),
  d: sc((c) => [N(`El templo del Muro ${flame(c.stats.DEF + 10)}. Tres de cuatro.`)], { end: true }),
}, 'Tu espalda, rígida como una tabla. Alguien te dice: «Muévete o te oxidas». No le haces caso.')

const CAP10 = ch('cap10', 'Capítulo 10', 'La noche de los Glotones', 31, 8, 350, {
  a: sc(() => [
    N('Gulaventa es la ciudad de los banquetes eternos. Las mesas no se vacían nunca. La gente come sin hambre y sin placer, con la mirada perdida.'),
    S(KAIA, '¿Esto es una fiesta o un funeral?'),
    N('El templo del Espíritu está en el centro, enterrado bajo montañas de dulces podridos.'),
    S(ILSE, 'Yo conozco este sitio.'),
  ], { next: 'b' }),
  b: sc((c) => [
    S(ILSE, 'Yo fui una de ellos. Una Glotona. Comía para no sentir. Años.'),
    S(ILSE, `Y un día, una persona de la Orden se sentó a mi lado y no me dio un sermón. Me dio una manzana y se quedó conmigo hasta que me la terminé.`),
    S(ILSE, `Eras tú, ${c.name}.`),
    N('Por eso te cuidó desde el primer día. No fue casualidad.'),
  ], { next: 'c' }),
  c: sc((c) => [
    N('Para llegar al altar hay que cruzar el Gran Banquete sin probar nada. Los Glotones susurran: «solo uno», «te lo mereces», «ya mañana».'),
    c.dietOk >= 60
      ? N(`Llevas ${c.dietOk} días eligiendo lo que comes. Los susurros te resbalan como lluvia.`)
      : c.dietOk >= 20
        ? N(`Llevas ${c.dietOk} días en orden. Los susurros pican, pero sabes contestarles.`)
        : N('Los susurros pesan. Ilse te coge de la mano y cruzáis juntos, como aquella vez, al revés.'),
    N(`El templo del Espíritu ${flame(c.stats.ESP + 10)}. Las cuatro Llamas madre vuelven a respirar.`),
  ], { end: true }),
}, 'Una manzana. Alguien que no te juzga. Te la comes despacio.')

const CAP11 = ch('cap11', 'Capítulo 11', 'El precio de Kaia', 34, 9, 400, {
  a: sc(() => [
    N('Esa noche, en la cubierta de la Brasa, Kaia no duerme. Tiene un mapa en las manos. Vuestro mapa, con la ruta marcada en rojo.'),
    N('Por la mañana, la nave está rodeada de sombras grises.'),
    S(HERALDO, 'Buenos días, Orden de la Llama. Gracias por la invitación, Kaia.'),
  ], { next: 'b' }),
  b: sc(() => [
    S(KAIA, '¡Me prometió que despertaría a mi hermano! ¡Lo prometió!'),
    S(HERALDO, 'Y lo haré. Cuando el mundo entero duerma, nadie echará de menos a nadie.'),
    N('Los generales se llevan la brasa del Hierro del núcleo de la nave. La Brasa cae en barrena sobre el bosque.'),
  ], { next: 'c' }),
  c: sc(() => [N('Entre los restos humeantes, Kaia se arrodilla delante de ti. No llora. Espera.')], {
    choices: [
      { label: 'Te perdono. Todos hemos querido un atajo.', next: 'd1', set: 'kaia_perdonada' },
      { label: 'Vete. No quiero verte.', next: 'd2', set: 'kaia_expulsada' },
    ],
  }),
  d1: sc(() => [S(KAIA, '…No me lo merezco.'), S(BRANN, 'Por eso se llama perdonar.')], { end: true }),
  d2: sc(() => [N('Kaia se marcha sin decir nada. Antes de perderse entre los árboles, deja su carcaj de flechas a tus pies.')], { end: true }),
}, 'Una promesa fácil de alguien que no la cumplirá. «Solo esta vez». Te lo creíste.')

const CAP12 = ch('cap12', 'Capítulo 12', 'La caída de Ascua', 37, 10, 500, {
  a: sc(() => [
    N('Volvéis a Ascua a pie. Tardáis días. Cuando llegáis, el cielo está gris de horizonte a horizonte.'),
    N('Los cuatro generales rodean la plaza. El Heraldo, en el centro, sostiene la brasa robada.'),
    S(HERALDO, 'Se acabó la función. Cuando apague los braseros de Ascua, la última llama del mundo se irá con ellos.'),
  ], { next: 'b' }),
  b: sc((c) => [
    S(BRANN, `${c.name}. Escúchame bien. Llévate a todos a la forja y bajad al hangar.`),
    YO(c, '¿Y tú?'),
    S(BRANN, 'Yo apagué una Llama una vez para salvarte. Ahora voy a sostener cuatro.'),
    c.flags.esperaste_brann ? S(BRANN, 'En el desierto me esperaste. Hoy me toca esperar a mí. Un poco más. Solo un poco más.') : N('Te das cuenta de que lleva días con la mano en el pecho.'),
  ], { next: 'c' }),
  c: sc((c) => [
    N('Brann se planta en el centro de la plaza con el martillo en alto. Golpea el yunque una vez. Las cuatro Llamas se alzan como columnas.'),
    N('Los generales retroceden. El Heraldo grita.'),
    N('Golpe. Golpe. Golpe. Como cuando te despertó.'),
    N('Y entonces, silencio.'),
    c.flags.perdonaste ? N('Lo último que oyes antes de que la luz te ciegue es su voz: «Me diste las gracias. Con eso me basta».') : N('Lo último que oyes antes de que la luz te ciegue es su voz: «Ahora sí. Ahora perdóname».'),
  ], { next: 'd' }),
  d: sc(() => [
    N('Cuando abres los ojos, Brann es una estatua en el centro de la plaza, con el martillo en alto y una sonrisa de piedra.'),
    N('Los braseros se han apagado. Los cuatro.'),
    N('El mundo entero se ha quedado quieto.'),
    N('FIN DEL ACTO II'),
  ], { end: true }),
}, 'El golpe de martillo de cada mañana. Ahora sabes que nunca falló ni un día.')

// ═══════════════════════════ ACTO III ═══════════════════════════
const CAP13 = ch('cap13', 'Capítulo 13', 'El Mundo en Pausa', 41, 11, 500, {
  a: sc(() => [
    N('Despiertas en el hangar. No sabes cuánto tiempo ha pasado. Estás solo.'),
    N('Fuera, el cielo es de un gris sin sombras. Las hojas no caen. El agua no corre. Hasta el viento está posado.'),
    N('Ascua está vacía. Solo la estatua de Brann sigue en la plaza, con el martillo en alto.'),
  ], { next: 'b' }),
  b: sc((c) => [
    N('Durante días haces lo único que sabes hacer: entrenar. Sin público. Sin nadie que te lo pida.'),
    c.streak >= 14
      ? N(`${c.streak} días seguidos. Tu cuerpo ya no necesita motivación. Necesita costumbre, y la tiene.`)
      : N('Algunos días no puedes. Te quedas sentado junto a la estatua de Brann. Al día siguiente vuelves a empezar. Eso también cuenta.'),
    N('Una mañana, cuando terminas tu última serie, la brasa del Hierro de la plaza da una chispa. Una sola.'),
  ], {
    choices: [
      { label: 'Golpear la estatua de Brann con su martillo', next: 'c1', set: 'golpeaste_brann' },
      { label: 'Salir a buscar al grupo', next: 'c2' },
    ],
  }),
  c1: sc(() => [N('Golpeas la piedra una vez. Solo una. Como hacía él contigo cada mañana.'), N('La estatua no se mueve. Pero ahora vas a volver cada día.')], { next: 'd' }),
  c2: sc(() => [N('Coges el martillo de Brann de sus manos de piedra. Pesa. Te lo cuelgas a la espalda.')], { next: 'd' }),
  d: sc(() => [N('Con el martillo a cuestas, bajas por el camino de Ascua. El mundo está en pausa. Tú no.')], { end: true }),
}, 'Tú, en un sofá, durante meses. El mundo seguía y tú no. Ahora es al revés.')

const CAP14 = ch('cap14', 'Capítulo 14', 'Las cenizas del martillo', 44, 12, 400, {
  a: sc(() => [
    N('El martillo de Brann no es un martillo cualquiera. Cuando golpeas con él, las cosas quietas tiemblan.'),
    N('Lo pruebas en un árbol de piedra. Una hoja se suelta y cae. La primera que cae en semanas.'),
  ], { next: 'b' }),
  b: sc((c) => [
    N(`Grabado en el mango, con la letra torpe de Brann: «Para ${c.name}. Un golpe al día».`),
    N('No dice «un gran golpe». Dice un golpe. Al día.'),
    YO(c, 'Lo sé, viejo. Lo sé.'),
    N('Empiezas a despertar a la gente de los caminos, de uno en uno. Es lento. Es suficiente.'),
  ], { end: true }),
})

const CAP15 = ch('cap15', 'Capítulo 15', 'Ilse de las Raíces', 47, 13, 400, {
  a: sc((c) => [
    N('Bajo el antiguo templo de Ascua, alguien ha cultivado un huerto subterráneo. Hay luz. Hay verde.'),
    S(ILSE, c.flags.ilse_ascua ? 'Te dije que alguien tenía que cuidar los braseros. Cuidé las raíces.' : 'Caí con la Brasa y desperté sola. Así que planté.'),
    S(ILSE, 'Treinta y dos personas despiertas. Comen de aquí. Nadie ha vuelto a ser Glotón.'),
  ], { next: 'b' }),
  b: sc((c) => [
    S(ILSE, `Te he visto pasar cada día con el martillo, ${c.name}. No he salido porque quería ver si volvías al día siguiente.`),
    S(ILSE, 'Volviste. Siempre volviste.'),
    N('Ilse se une de nuevo al grupo.'),
  ], { end: true }),
}, 'Un huerto pequeño en un balcón. Lo regabas a diario, hasta que dejaste de hacerlo.')

const CAP16 = ch('cap16', 'Capítulo 16', 'La deuda de Kaia', 50, 14, 500, {
  a: sc((c) => [
    N('Un silbido corta el aire gris: una flecha clavada a tus pies con una nota.'),
    c.flags.kaia_perdonada
      ? S(KAIA, 'Me perdonaste cuando no lo merecía. He pasado todo este tiempo ganándomelo.')
      : S(KAIA, 'Me echaste y tenías razón. Pero no he venido a pedir perdón. He venido a pagar.'),
    N('Detrás de ella, reparada con chatarra y obstinación, flota la Brasa.'),
  ], { next: 'b' }),
  b: sc(() => [
    S(KAIA, 'Tardé meses. No sé arreglar naves, así que aprendí. Un tornillo al día.'),
    S(ILSE, 'Un tornillo al día… eso suena a alguien que conozco.'),
    N('Kaia vuelve al grupo. Esta vez no hay mapas escondidos.'),
    N('🏅 Hito épico de nivel 50 alcanzado: Paladín de Hierro.'),
  ], { end: true }),
}, 'Alguien a quien fallaste. Un mensaje que nunca contestaste. Aún puedes.')

const CAP17 = ch('cap17', 'Capítulo 17', 'Tor no se rinde', 54, 15, 450, {
  a: sc((c) => [
    N('En Peñagrís, la fortaleza del Muro sigue en pie. Es lo único que no se ha detenido en el mundo.'),
    c.flags.tor_muro
      ? S(TOR, 'Me dejasteis sujetando el monte. Y aquí sigue el monte.')
      : S(TOR, 'Volví al Muro cuando cayó la nave. Alguien tenía que sujetarlo.'),
    S(TOR, 'Lo he aguantado a base de estirar por las mañanas, como me enseñaste. Ni una lesión en meses. A mi edad.'),
  ], { next: 'b' }),
  b: sc(() => [N('Tor carga una mochila del tamaño de una puerta.'), S(TOR, 'Vamos. El grupo vuelve a estar completo. Bueno… casi.'), N('Todos miráis hacia Ascua, donde una estatua sostiene un martillo que ya no tiene.')], { end: true }),
})

const CAP18 = ch('cap18', 'Capítulo 18', 'La página arrancada', 58, 16, 450, {
  a: sc(() => [
    N('En la Biblioteca Hundida, ahora seca, Ilse encuentra un trozo de papel quemado dentro del diario de Velkan.'),
    N('Es tu letra. Es la página que faltaba de tu cuaderno.'),
    N('«Brann sabe qué hacer. Confía en él. Pero no dejes que te convenza de que tienes que hacerlo solo.»'),
  ], { next: 'b' }),
  b: sc((c) => [
    S(ILSE, 'Velkan la arrancó. No quería que lo leyeras.'),
    S(KAIA, 'Porque solo eres fácil de parar. En grupo, no.'),
    c.flags.secreto ? N('Recuerdas el cuaderno escondido bajo tu jergón. Lo guardaste solo. Hoy lo lees en voz alta, para todos.') : N('Lees la frase en voz alta. Nadie dice nada. No hace falta.'),
  ], { end: true }),
}, 'Tú, rechazando ayuda una y otra vez. «Puedo yo solo». No podías.')

const CAP19 = ch('cap19', 'Capítulo 19', 'Bajo la capucha', 62, 18, 600, {
  a: sc(() => [
    N('El Heraldo os espera en lo alto del Camino Gris, junto al pedestal vacío. Solo.'),
    S(HERALDO, 'Habéis despertado a cuatrocientas personas. Molesto. Muy molesto.'),
    N('Lucháis. Esta vez no huye. Esta vez cae de rodillas.'),
  ], { next: 'b' }),
  b: sc((c) => [
    N('Le arrancas la capucha.'),
    N('Debajo no está Velkan.'),
    N(`Debajo estás tú. Tu cara, ${c.name}, gris como la piedra, con los ojos cansados de tus peores días.`),
    S({ who: 'El Heraldo', sprite: c.avatar }, 'Sorpresa.'),
  ], { next: 'c' }),
  c: sc((c) => [
    S({ who: 'El Heraldo', sprite: c.avatar }, 'Cuando rompiste la piedra y te fuiste, te dejaste algo en el pedestal. Tus ganas de parar. Tus excusas. Tus «ya mañana».'),
    S({ who: 'El Heraldo', sprite: c.avatar }, 'Velkan me dio forma. Pero el material… lo pusiste tú.'),
    N('El Heraldo se disuelve en polvo gris. Su voz sigue en el aire: «Nos veremos en la Torre. Allí estoy entero».'),
  ], {
    choices: [
      { label: 'Siempre ha sido parte de mí', next: 'd1', set: 'aceptas_sombra' },
      { label: 'No soy eso. Voy a destruirlo.', next: 'd2', set: 'rechazas_sombra' },
    ],
  }),
  d1: sc(() => [S(ILSE, 'Esa es la frase más valiente que te he oído.')], { end: true }),
  d2: sc(() => [S(TOR, 'Cuidado, muchacho. A veces lo que más odias es lo que menos entiendes.')], { end: true }),
}, 'El espejo de un baño. Tu cara de los peores días. La miraste y apartaste la vista.')

const CAP20 = ch('cap20', 'Capítulo 20', 'El Corazón Inmóvil', 66, 20, 500, {
  a: sc(() => [
    N('En las ruinas de un observatorio, Kaia encuentra los planos de Velkan.'),
    S(KAIA, 'Una torre. La Torre de Piedra, en el centro del mundo. Arriba hay algo que llama «el Corazón Inmóvil».'),
    S(ILSE, 'Ahí guarda el movimiento de todos los que convirtió en estatuas. Lo almacena. Lo detiene.'),
  ], { next: 'b' }),
  b: sc((c) => [
    S(TOR, 'Y si se rompe, ¿qué pasa?'),
    S(ILSE, 'Todos despiertan. A la vez. Incluido…'),
    N('Nadie dice el nombre. Todos lo pensáis.'),
    YO(c, 'Brann.'),
  ], { end: true }),
})

// ═══════════════════════════ ACTO IV ═══════════════════════════
const CAP21 = ch('cap21', 'Capítulo 21', 'La Brasa renace', 70, 22, 500, {
  a: sc(() => [
    N('Reunís a todos los despiertos en Ascua. Cuatrocientos. Seiscientos. Mil. Cada uno trae una pieza, una tabla, una herramienta.'),
    N('Reconstruís la Brasa entera. Esta vez con un núcleo de cuatro brasas, una por cada Llama.'),
    S(KAIA, 'Va a volar como nunca. Si no explota.'),
  ], { next: 'b' }),
  b: sc(() => [
    N('Antes de despegar, Tor aparece con un grifo enorme de plumas grises, domado en las montañas.'),
    S(TOR, 'Para ti. Las leyendas no van a pie.'),
    N('🏅 Hito épico de nivel 70: montura obtenida.'),
  ], { end: true }),
})

const CAP22 = ch('cap22', 'Capítulo 22', 'Los cuatro generales', 75, 26, 600, {
  a: sc((c) => [
    N('Para abrir la Torre hay que recuperar las cuatro brasas madre que los generales guardan en sus fortalezas.'),
    N(`Hierro: ${c.stats.FUE >= 50 ? 'lo arrancas de las manos del Gólem sin esfuerzo' : 'lo arrancas del Gólem a fuerza de insistir'}.`),
    N(`Aliento: ${c.stats.VIT >= 50 ? 'dejas atrás al Behemot en una carrera de tres días' : 'el Behemot se cansa antes que tú'}.`),
    N(`Muro: ${c.stats.DEF >= 50 ? 'resistes los golpes del Titán sin una sola molestia' : 'esquivas, cedes y no te rompes'}.`),
    N(`Espíritu: ${c.stats.ESP >= 50 ? 'la Hidra del Azúcar susurra y no te mueves ni un milímetro' : 'la Hidra susurra y tú, esta vez, contestas que no'}.`),
  ], { next: 'b' }),
  b: sc((c) => [N(`Con las cuatro brasas a bordo, la Brasa ${allLit(c) >= 40 ? 'brilla como un sol' : 'brilla como una promesa'}. Rumbo al centro del mundo.`)], { end: true }),
}, 'Cuatro pequeñas costumbres: entrenar, caminar, estirar, comer bien. Eso era todo. Siempre fue eso.')

const CAP23 = ch('cap23', 'Capítulo 23', 'La Torre de Piedra', 80, 30, 600, {
  a: sc(() => [
    N('La Torre de Piedra tiene cien pisos. En cada uno, una estatua tuya: tú a los cinco años, a los quince, a los treinta… Todas las versiones de ti que alguna vez se rindieron.'),
    S(ILSE, 'No las rompas. Mira lo que hacen.'),
  ], { next: 'b' }),
  b: sc((c) => [
    N('Cuando pasas junto a ellas, las estatuas giran la cabeza y te miran.'),
    N(`En el piso ochenta, la estatua más reciente: tú, en un sofá, el día antes de despertar. ${c.lostKg > 0 ? `Desde entonces has perdido ${c.lostKg} kg y ganado algo que no pesa.` : 'Desde entonces has ganado algo que no pesa.'}`),
    N('La estatua sonríe un poco. Solo un poco.'),
    N('🏅 Hito épico de nivel 80: el arco final comienza.'),
  ], { end: true }),
})

const CAP24 = ch('cap24', 'Capítulo 24', 'Velkan', 85, 34, 700, {
  a: sc(() => [
    N('En el piso noventa, un hombre viejo de túnica blanca cuida de un jardín de piedra.'),
    S(VELKAN, 'Habéis llegado lejos. Más que nadie.'),
    S(VELKAN, 'Mi hija se llamaba Lía. Le dolía todo. Cada paso. Yo era el mejor sanador del mundo y no pude quitarle ni un día de dolor.'),
    S(VELKAN, 'Así que quité el movimiento. Sin movimiento no hay dolor. Es la única cura que encontré.'),
  ], { next: 'b' }),
  b: sc((c) => [
    c.injuries.length ? YO(c, `A mí también me duele ${c.injuries[0]}. Algunos días mucho. Pero la piedra no me curó: me borró.`) : YO(c, 'La piedra no cura el dolor. Lo guarda para siempre.'),
    S(VELKAN, '…¿Y qué propones? ¿Que sufran?'),
    YO(c, 'Que se muevan despacio. Con ayuda. Despacio no es lo mismo que parado. Me lo enseñaste tú.'),
    N('Velkan se queda helado. Es su frase. La frase que te dijo vendándote la rodilla, hace mil años.'),
  ], {
    choices: [
      { label: 'Tender la mano a Velkan', next: 'c1', set: 'velkan_redimido' },
      { label: 'Atacar: ya ha hecho demasiado daño', next: 'c2', set: 'velkan_derrotado' },
    ],
  }),
  c1: sc(() => [N('Velkan mira tu mano mucho rato. Luego la coge. Su mano está fría, pero tiembla: se mueve.'), S(VELKAN, 'El Corazón está arriba. Y él te espera. Ve. Yo… me quedo regando.')], { end: true }),
  c2: sc(() => [N('Velkan no se defiende. Cae entre sus flores de piedra con una sonrisa cansada.'), S(VELKAN, 'Haz lo que yo no supe hacer.')], { end: true }),
}, 'Un sanador vendándote la rodilla: «Despacio no es lo mismo que parado».')

const CAP25 = ch('cap25', 'Capítulo 25', 'El Heraldo entero', 90, 38, 800, {
  a: sc((c) => [
    N('En la cima de la Torre late el Corazón Inmóvil: una piedra enorme que suena como un reloj parado.'),
    N('Delante, sentado en un trono de sofás de piedra, te espera el Heraldo. Ya no tiene capucha. Ya no se esconde. Es tú.'),
    S({ who: 'El Heraldo', sprite: c.avatar }, 'Estás cansado. Lo sé porque yo soy tu cansancio. Siéntate. Aquí no duele nada.'),
  ], { next: 'b' }),
  b: sc((c) => [
    N(`Lucháis. Cada golpe que le das, lo sientes tú también. ${strong(c) >= 200 ? 'Tienes fuerza para destruirlo. Podrías hacerlo.' : 'Está igualado. Siempre lo estuvo.'}`),
    S({ who: 'El Heraldo', sprite: c.avatar }, 'Si me destruyes, ¿quién te dirá que pares cuando lo necesites? ¿Quién descansará por ti?'),
    N('Y entiendes algo que la piedra nunca te dejó entender: el descanso no era el enemigo. Quedarse en él, sí.'),
  ], {
    choices: [
      { label: 'Abrazar al Heraldo: eres mi descanso, no mi cárcel', next: 'c1', set: 'abrazaste_heraldo' },
      { label: 'Destruirlo de un golpe con el martillo de Brann', next: 'c2', set: 'destruiste_heraldo' },
    ],
  }),
  c1: sc(() => [N('El Heraldo se queda rígido. Luego se deshace en tus brazos, no en polvo gris, sino en ceniza tibia, como la de una hoguera después de una buena noche.'), N('En tu pecho algo encaja. Te sientes completo.')], { end: true }),
  c2: sc(() => [N('El martillo cae. El Heraldo se rompe en mil pedazos de piedra que llueven sobre la Torre.'), N('Has ganado. Pero algo en ti se ha quedado sin voz. Tendrás que aprender a escuchar tu cansancio de otra manera.')], { end: true }),
}, 'El día que entendiste que descansar no es rendirse.')

const CAP26 = ch('cap26', 'Capítulo 26', 'La quinta Llama', 95, 42, 900, {
  a: sc(() => [
    N('El Corazón Inmóvil sigue latiendo. No se rompe con fuerza. Ni con magia.'),
    S(ILSE, 'En los textos de la Orden hay una leyenda: una quinta Llama que nadie encendió nunca. La Llama de la Constancia.'),
    S(TOR, 'Dicen que no está en ningún templo.'),
    S(KAIA, 'Dicen que la llevas encima.'),
  ], { next: 'b' }),
  b: sc((c) => [
    N('Pones la mano sobre el Corazón.'),
    N(`Recuerdas cada sesión: ${c.sessions}. Cada día de dieta cumplida: ${c.dietOk}. Cada viernes que derrotaste a un general: ${c.trophies}. Ninguno fue épico. Todos fueron un día normal.`),
    N('Esa era la quinta Llama. No un gran momento. Muchos momentos pequeños, uno detrás de otro.'),
    N('El Corazón Inmóvil se agrieta.'),
  ], { end: true }),
})

const FINAL = ch('final', 'Final', 'Forjado', 99, 45, 1500, {
  a: sc(() => [
    N('El Corazón estalla en luz. No es una explosión: es un amanecer.'),
    N('Por todo el mundo, las estatuas respiran. Un niño termina su salto. Una mujer toca la mano que tendía. Un pescador de Puerto Salitre, por fin, zarpa.'),
  ], { next: 'b' }),
  b: sc((c) => [
    N('En la plaza de Ascua, una estatua con el martillo en alto parpadea.'),
    S(BRANN, `…Has tardado, ${c.name}.`),
    YO(c, 'Un golpe al día, viejo. Lo ponía en el mango.'),
    c.flags.perdonaste || c.flags.abrazo ? S(BRANN, 'Ven aquí.') : S(BRANN, '¿Ahora sí me perdonas?'),
  ], { next: 'c' }),
  c: sc((c) => {
    const good = [c.flags.velkan_redimido, c.flags.abrazaste_heraldo, c.flags.kaia_perdonada, c.flags.esperaste_brann].filter(Boolean).length
    const lines: Line[] = []
    if (good >= 3) {
      lines.push(N('FINAL DE LA FORJA'))
      lines.push(N('Velkan llega a Ascua cargando semillas de su jardín. Ilse le da una pala. Kaia trae a su hermano. Tor por fin se sienta.'))
      lines.push(N('Esa noche encendéis las cinco Llamas juntos. No ardió nunca tan alto.'))
    } else if (c.flags.destruiste_heraldo) {
      lines.push(N('FINAL DEL MARTILLO'))
      lines.push(N('El mundo despierta y tú te conviertes en leyenda. Pero a veces, de noche, echas de menos esa voz que te pedía descansar. Aprenderás a escucharla de otro modo.'))
    } else {
      lines.push(N('FINAL DEL CAMINO'))
      lines.push(N('No todo se arregló. No todos volvieron. Pero el mundo se mueve, y tú con él. Eso, al final, era lo único que importaba.'))
    }
    return lines
  }, { next: 'd' }),
  d: sc((c) => [
    N(`Has llegado al nivel 99. ${c.sessions} sesiones. ${c.dietOk} días de dieta cumplida. ${c.trophies} generales derrotados.`),
    N('No lo hiciste en un gran día. Lo hiciste en muchos días normales.'),
    S(BRANN, 'Mañana, un poco. Pasado, un poco más.'),
    N(`Ya no eres una estatua. Estás ${c.g('Forjado', 'Forjada')}.`),
    N('— FIN —'),
    N('⭐ Si quieres, puedes Renacer: volver al nivel 1 con una estrella y vivir la historia otra vez, tomando otras decisiones.'),
  ], { end: true }),
})

export const ACT2: Chapter[] = [CAP4, CAP5, CAP6, CAP7, CAP8, CAP9, CAP10, CAP11, CAP12]
export const ACT3: Chapter[] = [CAP13, CAP14, CAP15, CAP16, CAP17, CAP18, CAP19, CAP20]
export const ACT4: Chapter[] = [CAP21, CAP22, CAP23, CAP24, CAP25, CAP26, FINAL]
