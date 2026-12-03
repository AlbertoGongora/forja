// ⛺ Campamento: escenas de hoguera para las semanas de entrenamiento entre capítulos.
// Cambian según quién está en tu grupo en ese momento de la historia.
import { BRANN, ILSE, KAIA, TOR, VELKAN, N, S, type Ctx, type Line } from './story-kit'

type Who = 'brann' | 'ilse' | 'kaia' | 'tor' | 'velkan'

export function partyAt(done: string[], flags: Record<string, boolean>): Who[] {
  const d = (id: string) => done.includes(id)
  const party: Who[] = []
  if (!d('cap12') || d('final')) party.push('brann')
  if ((d('prologo') && !d('cap12')) || d('cap15')) party.push('ilse')
  if ((d('cap6') && !d('cap11')) || (d('cap11') && flags.kaia_perdonada && !d('cap12')) || d('cap16')) party.push('kaia')
  if ((d('cap9') && flags.tor_grupo && !d('cap12')) || d('cap17')) party.push('tor')
  if (d('cap24') && flags.velkan_redimido) party.push('velkan')
  return party
}

const TALK: Record<Who, ((c: Ctx) => Line[])[]> = {
  brann: [
    (c) => [S(BRANN, 'Siéntate. No todo es avanzar: también hay que dejar que el hierro se enfríe para que coja temple.'), S(BRANN, `Esta semana entrena, ${c.name}. Lo que viene después necesita a alguien más fuerte del que eres hoy.`)],
    () => [S(BRANN, 'Cuando era joven quería subir de nivel en un día. Me rompí el hombro. Tardé un año en volver.'), S(BRANN, 'Las prisas son de la Inercia disfrazada de valor.')],
    (c) => [S(BRANN, `Llevas ${c.sessions} sesiones. Cuando te encontré no levantabas ni una taza.`), N('Brann remueve las brasas con el martillo. Sonríe sin mirarte.')],
    () => [S(BRANN, 'Hoy no hay historia, hay series. Mañana habrá historia porque hoy hubo series.')],
  ],
  ilse: [
    (c) => [S(ILSE, c.dietOk >= 10 ? `${c.dietOk} días de dieta en orden. Estoy orgullosa, que lo sepas.` : 'Cena algo con proteína antes de dormir. Lo digo como curandera, no como pesada.')],
    (c) => [S(ILSE, c.injuries.length ? `¿Qué tal ${c.injuries[0]}? No me mientas, que lo noto en cómo te sientas.` : 'Estira antes de dormir. Mañana me lo agradecerás.')],
    () => [S(ILSE, 'A veces pienso que el entrenamiento es como un huerto. No ves crecer nada… y un día hay tomates.')],
  ],
  kaia: [
    () => [S(KAIA, '¿Otra semana de entreno? Bah. Yo practico tiro. Tú levanta cosas pesadas. Nos vemos en la cima.')],
    (c) => [S(KAIA, `Racha de ${c.streak} días. Mi hermano no aguantaba ni tres. Me recuerdas a él… pero sin rendirte.`)],
    () => [S(KAIA, 'Dato pirata: los mejores barcos no son los más rápidos. Son los que no se hunden.')],
  ],
  tor: [
    () => [S(TOR, 'En mis tiempos no había campamentos. Había frío y piedras. Esto es un lujo, muchacho.')],
    (c) => [S(TOR, c.stats.DEF >= 30 ? 'Te mueves bien. Ya no crujes como una puerta vieja.' : 'Movilidad, muchacho. Diez minutos. No me hagas levantarme.')],
    () => [S(TOR, 'Un muro no se construye en un día. Se construye un ladrillo cada día. Igual que tú.')],
  ],
  velkan: [
    () => [S(VELKAN, 'He empezado a caminar cada mañana. Me duele. Pero el jardín crece.')],
    () => [S(VELKAN, 'Lía habría querido conocerte. Le gustaba la gente que no se rendía.')],
  ],
}

const ALONE: ((c: Ctx) => Line[])[] = [
  (c) => [N('Enciendes una hoguera pequeña. Solo tú y el martillo de Brann.'), N(`«Un golpe al día». Mañana toca entreno. ${c.streak >= 7 ? 'Como ayer. Como anteayer.' : 'Y pasado también.'}`)],
  () => [N('El mundo está en pausa, pero tu respiración no. La escuchas un rato. Luego duermes.')],
]

export function campScene(c: Ctx, party: Who[], weekIndex: number): Line[] {
  if (!party.length) return ALONE[weekIndex % ALONE.length](c)
  const who = party[weekIndex % party.length]
  const pool = TALK[who]
  return [N('La hoguera crepita. El grupo descansa entre batallas.'), ...pool[Math.floor(weekIndex / party.length) % pool.length](c)]
}

export const CAMP_XP = 25
