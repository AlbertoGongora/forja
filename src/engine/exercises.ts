import type { ActivityKind, Joint } from '../types'

// Catálogo extensible. Para añadir una actividad nueva (natación, capoeira…)
// basta con añadir ejercicios con su "kind" y, si tiene métricas nuevas,
// un tipo de bloque en types.ts.

export interface Exercise {
  id: string
  name: string
  kind: ActivityKind
  pattern: string
  muscles: string
  stress: Joint[] // articulaciones que carga
  increment: number // kg por subida
  alt?: string // variante más amable si molesta
  cue: string // indicación técnica pensando en las articulaciones
}

export const EXERCISES: Exercise[] = [
  // --- Pierna ---
  { id: 'prensa', name: 'Prensa de piernas', kind: 'fuerza', pattern: 'rodilla', muscles: 'Cuádriceps, glúteo', stress: ['rodilla'], increment: 5, alt: 'prensa-alta',
    cue: 'Bajada lenta (3 s). Rango cómodo: para donde la rodilla aún no se queja. Lumbar pegada al respaldo.' },
  { id: 'prensa-alta', name: 'Prensa con pies altos', kind: 'fuerza', pattern: 'rodilla', muscles: 'Glúteo, isquios, cuádriceps', stress: [], increment: 5,
    cue: 'Pies arriba en la plataforma: menos estrés en la rodilla. Recorrido corto al principio.' },
  { id: 'ext-cuad', name: 'Extensión de cuádriceps (rango parcial)', kind: 'fuerza', pattern: 'rodilla', muscles: 'Cuádriceps', stress: ['rodilla'], increment: 2.5, alt: 'spanish-squat',
    cue: 'Trabaja de 60° a extensión completa. Aprieta 1 s arriba. Peso ligero.' },
  { id: 'spanish-squat', name: 'Isométrico de pared (wall sit alto)', kind: 'fuerza', pattern: 'rodilla', muscles: 'Cuádriceps', stress: [], increment: 0,
    cue: 'Ángulo de rodilla abierto (~60°). El isométrico suele calmar la rodilla. Reps = segundos/10.' },
  { id: 'femoral-sent', name: 'Curl femoral sentado', kind: 'fuerza', pattern: 'cadera', muscles: 'Isquiotibiales', stress: [], increment: 2.5,
    cue: 'Controla la vuelta. Cadera bien pegada al asiento.' },
  { id: 'hip-thrust', name: 'Hip thrust en máquina', kind: 'fuerza', pattern: 'cadera', muscles: 'Glúteo', stress: ['espalda'], increment: 5, alt: 'puente-gluteo',
    cue: 'Sube con el glúteo, no arqueando la lumbar. Costillas abajo.' },
  { id: 'puente-gluteo', name: 'Puente de glúteo en suelo', kind: 'fuerza', pattern: 'cadera', muscles: 'Glúteo', stress: [], increment: 0,
    cue: 'Pausa 2 s arriba. Puedes añadir disco sobre la cadera más adelante.' },
  { id: 'abductor', name: 'Abductores en máquina', kind: 'fuerza', pattern: 'cadera', muscles: 'Glúteo medio', stress: [], increment: 5,
    cue: 'Glúteo medio fuerte = rodilla más estable.' },
  { id: 'gemelo', name: 'Gemelo en máquina / prensa', kind: 'fuerza', pattern: 'accesorio', muscles: 'Gemelos', stress: [], increment: 5,
    cue: 'Pausa abajo estirando, sube completo.' },

  // --- Tracción ---
  { id: 'jalon-neutro', name: 'Jalón al pecho agarre neutro', kind: 'fuerza', pattern: 'traccion-v', muscles: 'Dorsal, bíceps', stress: ['hombro'], increment: 5, alt: 'pullover-polea',
    cue: 'Agarre neutro (palmas enfrentadas): el más amable para el hombro. Baja escápulas primero.' },
  { id: 'pullover-polea', name: 'Pullover en polea alta', kind: 'fuerza', pattern: 'traccion-v', muscles: 'Dorsal', stress: [], increment: 2.5,
    cue: 'Brazos casi rectos, recorrido corto, sin encoger hombros.' },
  { id: 'remo-maquina', name: 'Remo sentado en máquina (pecho apoyado)', kind: 'fuerza', pattern: 'traccion-h', muscles: 'Espalda media, dorsal', stress: [], increment: 5,
    cue: 'Pecho apoyado = espalda baja descansada. Lleva codos atrás y junta escápulas.' },
  { id: 'remo-polea', name: 'Remo en polea baja', kind: 'fuerza', pattern: 'traccion-h', muscles: 'Espalda media', stress: ['espalda'], increment: 5, alt: 'remo-maquina',
    cue: 'Tronco quieto, sin balanceo.' },
  { id: 'face-pull', name: 'Face pull en polea', kind: 'fuerza', pattern: 'hombro-sano', muscles: 'Deltoides posterior, manguito', stress: [], increment: 2.5,
    cue: 'Ejercicio "seguro" para el hombro. Tira hacia la frente abriendo codos y rotando hacia fuera.' },
  { id: 'rot-externa', name: 'Rotación externa en polea', kind: 'fuerza', pattern: 'hombro-sano', muscles: 'Manguito rotador', stress: [], increment: 1,
    cue: 'Codo pegado al costado con toalla. Peso MUY ligero, lento.' },

  // --- Empuje ---
  { id: 'press-pecho', name: 'Press de pecho en máquina (agarre neutro)', kind: 'fuerza', pattern: 'empuje-h', muscles: 'Pecho, tríceps', stress: ['hombro'], increment: 5, alt: 'flexiones-incl',
    cue: 'Codos a ~45° del cuerpo, no abiertos. No bajes más allá de la línea del pecho.' },
  { id: 'flexiones-incl', name: 'Flexiones inclinadas (manos en banco)', kind: 'fuerza', pattern: 'empuje-h', muscles: 'Pecho, tríceps', stress: [], increment: 0,
    cue: 'Cuanto más alto el apoyo, más fácil. Cuerpo en bloque.' },
  { id: 'press-incl', name: 'Press inclinado en máquina', kind: 'fuerza', pattern: 'empuje-v', muscles: 'Pecho alto, hombro', stress: ['hombro'], increment: 5, alt: 'landmine',
    cue: 'Sustituye al press militar al principio: menos estrés en hombro.' },
  { id: 'landmine', name: 'Press landmine a una mano', kind: 'fuerza', pattern: 'empuje-v', muscles: 'Hombro, pecho alto', stress: [], increment: 2.5,
    cue: 'El arco del landmine respeta el hombro. Empuja hacia arriba y adelante.' },
  { id: 'elev-lat', name: 'Elevaciones laterales en polea', kind: 'fuerza', pattern: 'accesorio', muscles: 'Deltoides lateral', stress: ['hombro'], increment: 1, alt: 'face-pull',
    cue: 'Solo hasta la altura del hombro, ligeramente por delante del cuerpo.' },
  { id: 'triceps-polea', name: 'Extensión de tríceps en polea', kind: 'fuerza', pattern: 'accesorio', muscles: 'Tríceps', stress: [], increment: 2.5,
    cue: 'Codos fijos al costado.' },
  { id: 'curl-polea', name: 'Curl de bíceps en polea', kind: 'fuerza', pattern: 'accesorio', muscles: 'Bíceps', stress: [], increment: 2.5,
    cue: 'Sin balanceo. Bajada controlada.' },

  // --- Core (protege la espalda) ---
  { id: 'dead-bug', name: 'Dead bug', kind: 'fuerza', pattern: 'core', muscles: 'Core profundo', stress: [], increment: 0,
    cue: 'Lumbar pegada al suelo todo el rato. Reps por lado.' },
  { id: 'pallof', name: 'Pallof press en polea', kind: 'fuerza', pattern: 'core', muscles: 'Antirrotación', stress: [], increment: 2.5,
    cue: 'El cuerpo no gira. Aguanta 2 s con los brazos estirados. Reps por lado.' },
  { id: 'plancha', name: 'Plancha frontal', kind: 'fuerza', pattern: 'core', muscles: 'Core', stress: [], increment: 0,
    cue: 'Reps = bloques de 10 s. Glúteo apretado, sin hundir la lumbar.' },
  { id: 'bird-dog', name: 'Bird dog', kind: 'fuerza', pattern: 'core', muscles: 'Lumbar, glúteo', stress: [], increment: 0,
    cue: 'Lento, sin rotar la cadera. Reps por lado.' },

  // --- Cardio ---
  { id: 'bici', name: 'Bici estática', kind: 'cardio', pattern: 'cardio', muscles: 'Cardio', stress: [], increment: 0,
    cue: 'Zona 2: puedes hablar en frases completas. Sillín alto (rodilla casi extendida abajo).' },
  { id: 'eliptica', name: 'Elíptica', kind: 'cardio', pattern: 'cardio', muscles: 'Cardio', stress: [], increment: 0,
    cue: 'Bajo impacto. Ritmo de conversación.' },
  { id: 'cinta-incl', name: 'Caminar en cinta inclinada', kind: 'cardio', pattern: 'cardio', muscles: 'Cardio', stress: ['rodilla'], increment: 0, alt: 'bici',
    cue: 'Sin agarrarte. Inclinación 4-8 %, velocidad de paseo rápido.' },

  // --- Movilidad ---
  { id: 'gato-camello', name: 'Gato-camello', kind: 'movilidad', pattern: 'movilidad', muscles: 'Columna', stress: [], increment: 0, cue: 'Lento, respirando.' },
  { id: 'rot-toracica', name: 'Rotación torácica en cuadrupedia', kind: 'movilidad', pattern: 'movilidad', muscles: 'Dorsal alta', stress: [], increment: 0, cue: 'La lumbar no se mueve, gira la parte alta.' },
  { id: 'wall-slides', name: 'Wall slides', kind: 'movilidad', pattern: 'movilidad', muscles: 'Hombro, escápulas', stress: [], increment: 0, cue: 'Antebrazos en la pared, sube sin dolor.' },
  { id: '90-90', name: 'Cadera 90/90', kind: 'movilidad', pattern: 'movilidad', muscles: 'Cadera', stress: [], increment: 0, cue: 'Alterna lados sin manos si puedes.' },
  { id: 'flexor-cadera', name: 'Estiramiento flexor de cadera', kind: 'movilidad', pattern: 'movilidad', muscles: 'Psoas', stress: [], increment: 0, cue: 'Glúteo apretado, no arquees la lumbar.' },
  { id: 'colgarse', name: 'Colgarse con pies apoyados', kind: 'movilidad', pattern: 'movilidad', muscles: 'Hombro, columna', stress: [], increment: 0, cue: 'Descarga la columna. Pies en el suelo para quitar peso.' },
]

export const EX = Object.fromEntries(EXERCISES.map((e) => [e.id, e])) as Record<string, Exercise>
