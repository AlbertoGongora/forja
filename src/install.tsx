import { useEffect, useState } from 'react'

// Botón "Instalar app": usa el aviso nativo de instalación de Chrome/Edge/Samsung (Android y escritorio).
// En iPhone no existe ese aviso, así que se muestran las instrucciones de Safari.

let deferred: any = null
const listeners = new Set<() => void>()
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e
    listeners.forEach((l) => l())
  })
  window.addEventListener('appinstalled', () => {
    deferred = null
    listeners.forEach((l) => l())
  })
}

const isStandalone = () =>
  window.matchMedia?.('(display-mode: standalone)').matches || (navigator as any).standalone === true
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent)

export function useInstall() {
  const [, force] = useState(0)
  useEffect(() => {
    const l = () => force((x) => x + 1)
    listeners.add(l)
    return () => { listeners.delete(l) }
  }, [])
  return {
    installed: isStandalone(),
    canPrompt: !!deferred,
    ios: isIOS(),
    install: async () => {
      if (!deferred) return false
      deferred.prompt()
      const r = await deferred.userChoice
      deferred = null
      force((x) => x + 1)
      return r?.outcome === 'accepted'
    },
  }
}

export function InstallButton({ compact = false }: { compact?: boolean }) {
  const { installed, canPrompt, ios, install } = useInstall()
  const [help, setHelp] = useState(false)
  const [hidden, setHidden] = useState(() => { try { return localStorage.getItem('forja:install-hide') === '1' } catch { return false } })
  if (installed) return compact ? null : <div className="small ok">✔ Forja está instalada en este dispositivo.</div>
  if (compact && hidden) return null
  return (
    <div className={compact ? 'win' : ''} style={compact ? { padding: 10 } : undefined}>
      <div className="row between">
        <div className="small grow">
          <b>📲 Instala Forja</b>
          <div className="sub">Icono propio, pantalla completa y funciona sin conexión.</div>
        </div>
        {compact && <button className="btn sm ghost" aria-label="Ocultar" onClick={() => { setHidden(true); try { localStorage.setItem('forja:install-hide', '1') } catch {} }}>✕</button>}
      </div>
      <button className="btn gold block mt" onClick={async () => { if (canPrompt) await install(); else setHelp(true) }}>
        {canPrompt ? '📲 Instalar app' : '📲 Cómo instalarla'}
      </button>
      {help && (
        <div className="small mt" style={{ lineHeight: 1.5 }}>
          {ios ? (
            <>En <b>Safari</b>: toca el botón <b>Compartir</b> (cuadrado con flecha) → <b>Añadir a pantalla de inicio</b> → <b>Añadir</b>.</>
          ) : (
            <>En <b>Chrome</b>: menú <b>⋮</b> (arriba a la derecha) → <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b> → <b>Instalar</b>. Si no aparece, recarga la página y espera unos segundos.</>
          )}
        </div>
      )}
    </div>
  )
}

// Versión instalada y botón para buscar actualización a mano
export function VersionInfo() {
  const [state, setState] = useState<'idle' | 'busy' | 'ok'>('idle')
  const check = async () => {
    setState('busy')
    try {
      const reg = await navigator.serviceWorker?.getRegistration()
      await reg?.update()
    } catch {}
    setState('ok')
    setTimeout(() => location.reload(), 800)
  }
  return (
    <div className="small mt">
      Versión <b className="mono">{__APP_VERSION__}</b>
      <button className="btn sm ghost" style={{ marginLeft: 8 }} disabled={state === 'busy'} onClick={check}>{state === 'busy' ? 'Buscando…' : state === 'ok' ? 'Recargando…' : '🔄 Buscar actualización'}</button>
      <div className="sub small">Se actualiza sola al abrirla. Nunca hace falta desinstalarla, y tus datos no se tocan.</div>
    </div>
  )
}
