// ===== Modo historia: «Las Cuatro Llamas» =====
// Historia ramificada y local. Cada escena es una función de tus datos reales (ctx),
// así que el texto cambia según lo que hayas hecho de verdad. Las decisiones guardan
// "flags" que cambian escenas posteriores. Preparado para, en el futuro, enchufar IA
// en las escenas intermedias sin tocar la trama principal.

export interface Ctx {
  name: string
  g: (m: string, f: string) => string // género
  cls: string // nombre de clase
  level: number
  stats: { FUE: number; VIT: number; DEF: number; ESP: number }
  sessions: number
  weeks: number
  best?: { exercise: string; kg: number }
  lostKg: number
  streak: number
  dietOk: number
  injuries: string[] // zonas: "hombro", "rodilla"…
  trophies: number
  lastBoss?: string
  flags: Record<string, boolean>
}

export interface Line { who?: string; sprite?: string; text: string }
export interface Choice { label: string; next: string; set?: string; cond?: (c: Ctx) => boolean }
export interface Scene { lines: (c: Ctx) => Line[]; choices?: Choice[]; next?: string; end?: boolean }
export interface Chapter {
  id: string
  num: string
  title: string
  unlock: (c: Ctx) => boolean
  requirement: string
  xp: number
  start: string
  scenes: Record<string, Scene>
  memory?: string
}

// Personajes
const BRANN = { who: 'Maese Brann', sprite: 'av-guerrero-h6' }
const ILSE = { who: 'Ilse', sprite: 'av-maga-h3' }
const HERALDO = { who: 'El Heraldo', sprite: 'Liche del Estancamiento' }
const N = (text: string): Line => ({ text })
const S = (who: { who: string; sprite: string }, text: string): Line => ({ ...who, text })

const flame = (v: number) => (v >= 40 ? 'arde con fuerza' : v >= 25 ? 'arde firme' : v >= 15 ? 'empieza a prender' : 'apenas humea')

export const CHAPTERS: Chapter[] = [
  // ───────────────────────── PRÓLOGO ─────────────────────────
  {
    id: 'prologo', num: 'Prólogo', title: 'El que no se movía', xp: 100, start: 'a',
    unlock: () => true, requirement: 'Disponible desde el principio',
    scenes: {
      a: {
        lines: (c) => [
          N('Silencio. Durante mucho tiempo, solo silencio.'),
          N('Y entonces, un golpe de martillo. Otro. Otro más.'),
          S(BRANN, '¿Me oyes? Mueve un dedo. Uno solo. Con eso me basta.'),
          N('Lo mueves. Cruje como una bisagra vieja.'),
          S(BRANN, `Bienvenid${c.g('o', 'a')} de vuelta, ${c.name}. Llevabas mucho tiempo quiet${c.g('o', 'a')}.`),
        ],
        choices: [
          { label: '¿Quién eres?', next: 'b1' },
          { label: '¿Cómo sabes mi nombre?', next: 'b2', set: 'sospecha' },
        ],
      },
      b1: {
        lines: () => [S(BRANN, 'Brann. Herrero de Ascua. Y, por lo visto, el único que no te dio por muerto.')],
        next: 'c',
      },
      b2: {
        lines: () => [
          N('Brann tarda en responder un segundo de más.'),
          S(BRANN, '…Lo llevabas grabado en el brazal. Nada más.'),
          N('Miras tu muñeca. No hay ningún brazal.'),
        ],
        next: 'c',
      },
      c: {
        lines: (c) => [
          S(ILSE, 'Apártate, Brann, que le vas a asustar. Déjame verl' + c.g('e', 'a') + '.'),
          c.injuries.length
            ? S(ILSE, `Te palpa ${c.injuries.slice(0, 2).join(' y ')}. «Esto lleva tiempo sin moverse bien. Iremos despacio, ¿me oyes? Despacio no es lo mismo que parado.»`)
            : S(ILSE, `«Rígid${c.g('o', 'a')}, pero enter${c.g('o', 'a')}. Tienes suerte.»`),
          S(ILSE, 'Te encontramos en el Camino Gris, cubiert' + c.g('o', 'a') + ' de polvo. Igual que las estatuas.'),
          N('¿Estatuas?'),
          S(ILSE, 'La Inercia. Primero dejas de moverte un día. Luego una semana. Luego un año. Y un día te conviertes en piedra y ya no recuerdas por qué querías moverte.'),
        ],
        next: 'd',
      },
      d: {
        lines: (c) => [
          N('Te llevan a la plaza. Cuatro braseros de bronce rodean una piedra con forma de yunque.'),
          S(BRANN, 'Las Cuatro Llamas: Hierro, Aliento, Muro y Espíritu. Mientras ardan, la Inercia no entra en Ascua.'),
          N(`La del Hierro ${flame(c.stats.FUE)}. La del Aliento ${flame(c.stats.VIT)}. La del Muro ${flame(c.stats.DEF)}. La del Espíritu ${flame(c.stats.ESP)}.`),
          S(BRANN, 'Se apagaron el día que caíste—'),
          N('Se corta. Carraspea.'),
          S(BRANN, '—el día que llegó la Inercia, quiero decir.'),
        ],
        choices: [
          { label: 'Enséñame a encenderlas.', next: 'e1', set: 'decidido' },
          { label: 'No sé si puedo.', next: 'e2', set: 'dudas' },
        ],
      },
      e1: {
        lines: () => [
          S(BRANN, 'Así me gusta. No se encienden con magia. Se encienden con trabajo.'),
          S(BRANN, 'Cada serie es leña para el Hierro. Cada paseo, aire para el Aliento. Cada estiramiento, piedra para el Muro. Cada comida bien elegida, aceite para el Espíritu.'),
          N('Por primera vez en mucho tiempo, sientes calor en las manos.'),
        ],
        end: true,
      },
      e2: {
        lines: () => [
          S(BRANN, 'Nadie puede al principio. Por eso se empieza despacio.'),
          S(ILSE, 'Mañana, un poco. Pasado, un poco más. La Inercia odia una cosa por encima de todo: que vuelvas al día siguiente.'),
          N('Por primera vez en mucho tiempo, sientes calor en las manos.'),
        ],
        end: true,
      },
    },
  },

  // ───────────────────────── CAPÍTULO 1 ─────────────────────────
  {
    id: 'cap1', num: 'Capítulo 1', title: 'La Llama del Hierro', xp: 150, start: 'a',
    unlock: (c) => c.level >= 3 || c.sessions >= 3, requirement: 'Nivel 3 o 3 sesiones completadas',
    memory: 'Un estandarte con cuatro llamas. Tú lo sostenías. Alguien gritaba tu nombre desde muy lejos.',
    scenes: {
      a: {
        lines: (c) => [
          N('La forja huele a carbón y a hierro caliente. Brann te observa con los brazos cruzados.'),
          c.best
            ? S(BRANN, `Hace nada no podías levantar ni mi martillo. Hoy mueves ${c.best.kg} kg en ${c.best.exercise.toLowerCase()}. No está mal para una estatua.`)
            : S(BRANN, 'Aún te tiembla el pulso. Pero vienes. Eso es lo que cuenta.'),
          c.sessions >= 6
            ? S(BRANN, `${c.sessions} veces has cruzado esa puerta. Los del pueblo ya hablan de ti.`)
            : S(BRANN, 'Los del pueblo aún te miran raro. Ya se les pasará.'),
          N('Entonces la tierra tiembla. Un brasero de la plaza se tambalea.'),
        ],
        next: 'b',
      },
      b: {
        lines: (c) => [
          N('En la entrada del pueblo hay una figura alta y gris. Donde pisa, la hierba deja de moverse.'),
          S(HERALDO, `Vaya, vaya. La estatua que se escapó.`),
          S(HERALDO, `Vuelve a dormir, ${c.g('campeón', 'campeona')}. Se estaba tan bien sin moverse… Sin dolor. Sin esfuerzo. Sin lunes.`),
          c.lastBoss ? S(HERALDO, `Has roto a ${c.lastBoss}. Qué maleducad${c.g('o', 'a')}. Era de mis favoritos.`) : N('Su voz suena como una puerta que nadie abre.'),
        ],
        choices: [
          { label: '⚔️ Atacar', next: 'c1', set: 'atacaste' },
          { label: '❓ ¿Me conoces?', next: 'c2', set: 'preguntaste' },
          { label: '🛡️ Proteger a Ilse', next: 'c3', set: 'protegiste' },
        ],
      },
      c1: {
        lines: (c) => [
          c.stats.FUE >= 15
            ? N(`Tu golpe de ${c.cls.toLowerCase()} le alcanza de lleno. El Heraldo retrocede tres pasos y, por primera vez, deja de sonreír.`)
            : N('Tu golpe es torpe y lento. El Heraldo se ríe… pero retrocede ante el chisporroteo del brasero del Hierro.'),
          S(HERALDO, 'Interesante. Aún queda algo dentro de ti.'),
        ],
        next: 'd',
      },
      c2: {
        lines: () => [
          S(HERALDO, '¿Conocerte? Yo te puse ahí.'),
          N('Te mira como quien mira una obra propia.'),
          S(HERALDO, 'Y no fue difícil. Lo hiciste casi todo tú solo.'),
        ],
        next: 'd',
      },
      c3: {
        lines: () => [
          N('Te interpones entre el Heraldo e Ilse. No sabes muy bien por qué; tu cuerpo lo hace antes de que lo pienses.'),
          S(ILSE, '…Gracias.'),
          S(HERALDO, 'Siempre igual. Proteges a todos menos a ti.'),
        ],
        next: 'd',
      },
      d: {
        lines: (c) => [
          N('El Heraldo se desvanece en una nube de polvo gris.'),
          S(BRANN, 'Volverá. Y cada viernes mandará a uno de sus generales. Si los derribas, recuperarás lo que te quitaron.'),
          N(`El brasero del Hierro ${flame(c.stats.FUE + 5)}. Al mirarlo, algo se mueve en tu memoria.`),
        ],
        end: true,
      },
    },
  },

  // ───────────────────────── CAPÍTULO 2 ─────────────────────────
  {
    id: 'cap2', num: 'Capítulo 2', title: 'La despensa de los dioses', xp: 200, start: 'a',
    unlock: (c) => c.level >= 6 && c.trophies >= 1, requirement: 'Nivel 6 y derrotar 1 jefe del viernes',
    memory: 'Una mesa larga. Gente riendo. Tú también reías, antes de dejar de hacerlo.',
    scenes: {
      a: {
        lines: (c) => [
          N('El huerto de Ilse está detrás del templo. O lo estaba: las plantas se han vuelto pálidas y blandas.'),
          S(ILSE, 'Los Glotones. Criaturas de la Inercia. No atacan: susurran. «Solo uno más». «Ya mañana».'),
          c.dietOk >= 10
            ? S(ILSE, `He visto tu cuaderno de comidas: ${c.dietOk} días en orden. A ti ya no te susurran tan fuerte.`)
            : c.dietOk >= 3
              ? S(ILSE, `${c.dietOk} días en orden. Vas bien. Los Glotones se ponen nerviosos cuando alguien elige lo que come.`)
              : S(ILSE, 'Tu cuaderno de comidas está casi vacío. No te riño: es justo lo que los Glotones quieren.'),
          S(ILSE, 'La Llama del Espíritu no se alimenta de fuerza. Se alimenta de decisiones pequeñas, repetidas.'),
        ],
        next: 'b',
      },
      b: {
        lines: () => [
          N('Esa noche no puedes dormir. Bajas a la forja a por agua.'),
          N('Detrás de un ladrillo suelto asoma un cuaderno de tapas quemadas.'),
          N('Lo abres. Reconoces la letra al instante.'),
          N('Es la tuya.'),
          N('«Si lees esto, es que he vuelto a caer. Brann sabe qué hacer. Confía en él. Pero no dejes que te convenza de que—»'),
          N('La página está arrancada.'),
        ],
        choices: [
          { label: 'Preguntar a Brann ahora mismo', next: 'c1', set: 'confrontaste' },
          { label: 'Guardar el cuaderno en secreto', next: 'c2', set: 'secreto' },
        ],
      },
      c1: {
        lines: (c) => [
          N('Brann está sentado junto al fuego, como si te esperara.'),
          S(BRANN, '…Lo has encontrado.'),
          N('Deja el martillo. No te mira a los ojos.'),
          S(BRANN, 'No es el momento. Cuando el Hierro y el Espíritu ardan a la vez, te lo contaré todo. Te lo juro por estas manos.'),
          c.flags.sospecha ? N('Recuerdas el brazal que nunca existió. Brann también miente mal.') : N('Por primera vez, el herrero parece cansado.'),
        ],
        end: true,
      },
      c2: {
        lines: (c) => [
          N('Escondes el cuaderno bajo tu jergón.'),
          N('Al día siguiente, Brann te saluda como siempre. Pero mira el ladrillo suelto dos veces.'),
          c.flags.protegiste ? S(ILSE, 'Estás raro. Si necesitas contarme algo… tú me protegiste. Yo también sé guardar secretos.') : N('Ilse te observa desde el huerto, en silencio.'),
        ],
        end: true,
      },
    },
  },

  // ───────────────────────── CAPÍTULO 3 ─────────────────────────
  {
    id: 'cap3', num: 'Capítulo 3', title: 'El Camino Gris', xp: 250, start: 'a',
    unlock: (c) => c.level >= 10 && c.trophies >= 2, requirement: 'Nivel 10 y derrotar 2 jefes del viernes',
    memory: 'Un martillo golpeando piedra. Cada día. La misma hora. Alguien que no se rendía contigo.',
    scenes: {
      a: {
        lines: (c) => [
          N('Brann te pide que le acompañes. Caminan hacia el norte, por donde nadie del pueblo quiere ir.'),
          c.stats.VIT >= 15
            ? N('Hace semanas este camino te habría dejado sin aliento. Hoy lo subes conversando.')
            : N('La cuesta te cuesta. Brann aminora el paso sin decir nada.'),
          N('El Camino Gris está lleno de estatuas. Gente a mitad de un paso. Una mujer con la mano tendida. Un niño a punto de saltar.'),
          S(BRANN, 'No son estatuas. Son personas que un día lo dejaron para mañana.'),
        ],
        next: 'b',
      },
      b: {
        lines: (c) => [
          N('Al final del camino hay un pedestal vacío. Encima, dos huellas grabadas en la piedra.'),
          N('Son de tu tamaño exacto.'),
          S(BRANN, `No te encontré, ${c.name}.`),
          S(BRANN, 'Te esperé. Cada mañana, durante años, subí aquí y golpeé esta piedra con mi martillo. Una vez. Solo una. Para que supieras que alguien seguía viniendo.'),
          c.flags.sospecha ? S(BRANN, 'Por eso sabía tu nombre. Lo sé desde mucho antes de que te convirtieras en piedra.') : N('Recuerdas el martillo del principio. Golpe. Golpe. Golpe.'),
          c.streak >= 7 ? S(BRANN, `Y ahora vienes tú cada día. ${c.streak} seguidos. Ya no necesitas que nadie golpee tu piedra.`) : N('Te das cuenta de que lleva el martillo encima. Siempre lo lleva.'),
        ],
        choices: [
          { label: 'Abrazar a Brann', next: 'c1', set: 'abrazo' },
          { label: '¿Por qué yo?', next: 'c2', set: 'porque' },
        ],
      },
      c1: {
        lines: () => [N('El viejo herrero se queda rígido un segundo. Luego te devuelve el abrazo, fuerte, como quien suelta algo que llevaba años cargando.')],
        next: 'd',
      },
      c2: {
        lines: () => [S(BRANN, 'Porque fuiste el primero en encender las Llamas. Y porque yo…'), N('Se calla. Algo se mueve entre las estatuas.')],
        next: 'd',
      },
      d: {
        lines: (c) => [
          S(HERALDO, 'Qué conmovedor. De verdad. Casi me muevo.'),
          N('El Heraldo aparece sentado sobre la cabeza de una estatua.'),
          S(HERALDO, `Dile la verdad, viejo. Dile quién apagó la primera Llama.`),
          N('Brann palidece.'),
          c.flags.confrontaste ? S(BRANN, `${c.name}… te prometí contártelo todo. Y lo haré. Pero no delante de él.`) : N('Brann aprieta el mango del martillo hasta que le blanquean los nudillos.'),
          N('Continuará…'),
        ],
        end: true,
      },
    },
  },
]

export const NEXT_TEASER = { num: 'Capítulo 4', title: 'Quien apagó la primera Llama', note: '🔨 En construcción' }

// Fragmentos de memoria: uno por cada jefe del viernes derrotado
export const MEMORIES = [
  'Unas zapatillas viejas junto a la puerta. Hace mucho que nadie las usa.',
  'Tu reflejo en un escaparate. Tardas un segundo en reconocerte.',
  'Una báscula guardada al fondo de un armario. Polvo encima.',
  'Alguien te dice «ya empezarás el lunes». Tú asientes. Muchos lunes.',
  'Un gimnasio lleno de gente. Tú, en medio, como si fuera tu casa. Lo era.',
  'Una rodilla que se queja al subir escaleras. La ignoras. Otra vez.',
  'Alguien que te pide que salgáis a caminar. «Ahora no, estoy cansado».',
  'La primera vez que levantaste más que nadie. El ruido del hierro. La risa.',
  'Una sala de espera. Un papel. Semanas que se vuelven grises.',
  'Alguien que no se rinde contigo. Cada día, a la misma hora.',
  'Un estandarte con cuatro llamas. Lo sostenías tú.',
  'El día en que decidiste levantarte. No fue un gran día. Fue un día normal. Ese fue el truco.',
]
