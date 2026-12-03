// Grimorio: los métodos de entrenamiento que aplica Forja, con su base científica.
const METHODS = [
  {
    icon: '🎯', name: 'RIR: repeticiones en recámara',
    what: 'En vez de porcentajes, el esfuerzo se mide por cuántas repeticiones te quedarían antes del fallo. RIR 3 = podrías hacer 3 más con buena técnica.',
    how: 'Cada ejercicio trae un RIR objetivo. Al terminar la serie, apunta cuántas te quedaban. La app ajusta el peso de la siguiente sesión.',
    why: 'Se ajusta a cómo estás cada día (sueño, turnos, estrés). Funciona igual o algo mejor que cargar por porcentajes.',
    ref: 'Zourdos et al. 2016 (JSCR) · Helms et al. 2016 (NSCA) · Helms et al. 2018 (Front. Physiol.)',
  },
  {
    icon: '🐢', name: 'Heavy Slow Resistance (tempo lento)',
    what: 'Repeticiones lentas (unos 3 s bajando y 3 s subiendo) con carga suficiente. Es el método de referencia para fortalecer tendones doloridos.',
    how: 'Fases Despertar (tempo 3-1-2) y día "Tendón" de la fase Forja (3-0-3). Más tiempo bajo tensión, menos tirones y más control.',
    why: 'Ha igualado o superado a los excéntricos clásicos en dolor y función, y es más fácil de cumplir. A tus hombros y rodilla les viene bien.',
    ref: 'Beyer et al. 2015 (Am J Sports Med) · Morrison & Cook 2022 (Sports Med)',
  },
  {
    icon: '🧊', name: 'Isométricos analgésicos',
    what: 'Aguantar una posición (sin moverse) 30-45 s a un esfuerzo medio-alto reduce el dolor de tendón de forma inmediata y durante un rato.',
    how: 'Si la rodilla está marcada como sensible, el calentamiento de los días de pierna incluye 4 aguantes en sentadilla de pared con 2 min de descanso.',
    why: 'En el estudio original, una sola sesión redujo el dolor de rodilla al instante y el efecto aún duraba a los 45 minutos.',
    ref: 'Rio et al. 2015 (Br J Sports Med)',
  },
  {
    icon: '🪜', name: 'Doble progresión',
    what: 'Primero subes repeticiones dentro del rango (por ejemplo, de 10 a 12). Cuando completas el tope en todas las series, subes el peso y vuelves a la parte baja del rango.',
    how: 'Lo hace la app sola: verás el peso sugerido y el motivo debajo de cada ejercicio.',
    why: 'Es la progresión más simple y segura para máquinas y principiantes o reiniciados. Sin saltos bruscos.',
    ref: 'Principio de sobrecarga progresiva (ACSM 2009)',
  },
  {
    icon: '📅', name: 'Frecuencia: cada músculo 2-3 veces por semana',
    what: 'Repartir el trabajo de cada grupo muscular en 2 o más días da mejores resultados de músculo que concentrarlo en 1.',
    how: 'Rutina full body lunes, miércoles y viernes: cada músculo se trabaja 3 veces con poco volumen por sesión. Ideal para tus articulaciones.',
    why: 'El metaanálisis de referencia concluye que conviene entrenar cada grupo muscular al menos 2 veces por semana.',
    ref: 'Schoenfeld, Ogborn & Krieger 2016 (Sports Med)',
  },
  {
    icon: '📈', name: 'Volumen progresivo hasta unas 10 series semanales',
    what: 'Más series semanales por músculo = más crecimiento, hasta cierto punto. Más de 10 series por semana dio casi el doble que menos de 5.',
    how: 'Despertar: unas 4-6 series por músculo y semana. Cimientos: unas 8-10. Forja: 10 o más. El volumen sube cuando tus articulaciones ya están preparadas.',
    why: 'Empezar con el volumen alto tras años parado es la receta para lesionarse. Se gana por escalones.',
    ref: 'Schoenfeld, Ogborn & Krieger 2017 (J Sports Sci)',
  },
  {
    icon: '🌊', name: 'Periodización ondulante diaria (DUP)',
    what: 'Cada día de la semana trae un estímulo distinto: pesado (6-8 reps), volumen (8-12) y tendón (12-15 lento).',
    how: 'Se activa en la semana 9 (fase Forja), con ciclos de 4 semanas: 3 de carga y 1 de descarga.',
    why: 'Los programas periodizados ganan algo más de fuerza que los no periodizados. Para el músculo, la ondulante y la lineal salen parecidas, así que se elige DUP por variedad y para repartir el estrés articular.',
    ref: 'Moesgaard et al. 2022 (Sports Med) · Grgic et al. 2017 (PeerJ)',
  },
  {
    icon: '🫀', name: 'Cardio en zona 2',
    what: 'Cardio a ritmo de conversación (frecuencia cardíaca aprox. 180 - tu edad). Mejora la base aeróbica sin robar recuperación a las pesas.',
    how: 'Martes y jueves en bici o elíptica: empieza con 15 min y suma 2 min por semana hasta 40.',
    why: 'Es bajo impacto y casi no fatiga, así que encaja con keto y con articulaciones sensibles.',
    ref: 'Pauta práctica de baja intensidad. La fórmula 180 - edad es una aproximación, no una medición.',
  },
]

export function Grimoire({ onClose }: { onClose: () => void }) {
  return (
    <div className="overlay" onClick={onClose} style={{ alignItems: 'flex-start', overflowY: 'auto' }}>
      <div className="win" onClick={(e) => e.stopPropagation()} style={{ marginTop: 20 }}>
        <div className="row between"><h2>📖 Grimorio de métodos</h2><button className="btn sm ghost" onClick={onClose}>✕</button></div>
        <div className="sub small">Los métodos que aplica tu programa y por qué. Toca cada uno para leerlo.</div>
        {METHODS.map((m) => (
          <details key={m.name} className="item">
            <summary><b>{m.icon} {m.name}</b></summary>
            <div className="small" style={{ marginTop: 6, lineHeight: 1.5 }}>
              <p style={{ margin: '4px 0' }}><span className="gold">Qué es:</span> {m.what}</p>
              <p style={{ margin: '4px 0' }}><span className="gold">Cómo lo usa Forja:</span> {m.how}</p>
              <p style={{ margin: '4px 0' }}><span className="gold">Por qué:</span> {m.why}</p>
              <p className="sub" style={{ margin: '4px 0' }}>📚 {m.ref}</p>
            </div>
          </details>
        ))}
        <div className="sub small mt">Esto es una guía de entrenamiento, no un consejo médico. Si algo duele más de 3/10 o va a peor de una sesión a la siguiente, para y consúltalo con un fisio.</div>
      </div>
    </div>
  )
}
