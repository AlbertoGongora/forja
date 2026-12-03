import { useState } from 'react'
import { Provider, useProfile } from './store'
import { Today } from './screens/Today'
import { Training } from './screens/Training'
import { Food } from './screens/Food'
import { Progress } from './screens/Progress'
import { Hero } from './screens/Hero'
import { Onboarding } from './screens/Onboarding'

const TABS = [
  ['hoy', '🗡️', 'Hoy'],
  ['entreno', '⚔️', 'Entreno'],
  ['comida', '🍖', 'Comida'],
  ['progreso', '📈', 'Progreso'],
  ['heroe', '🛡️', 'Héroe'],
] as const

export default function App() {
  const profile = useProfile()
  const [tab, setTab] = useState<string>('hoy')
  const [date, setDate] = useState<string | undefined>()

  if (profile === 'loading') return null
  if (!profile) return <Onboarding />

  const go = (t: string, d?: string) => { setDate(d); setTab(t); window.scrollTo(0, 0) }

  return (
    <Provider profile={profile}>
      <main className="app">
        {tab === 'hoy' && <Today go={go} />}
        {tab === 'entreno' && <Training key={date} initialDate={date} />}
        {tab === 'comida' && <Food />}
        {tab === 'progreso' && <Progress />}
        {tab === 'heroe' && <Hero key={date} initialTab={date === 'ajustes' ? 'ajustes' : 'hoja'} />}
      </main>
      <nav className="tabs">
        <div>
          {TABS.map(([id, icon, label]) => (
            <button key={id} className={tab === id ? 'act' : ''} onClick={() => go(id)}>
              <span>{icon}</span>{id === 'heroe' && profile.sex === 'm' ? 'Heroína' : label}
            </button>
          ))}
        </div>
      </nav>
    </Provider>
  )
}
