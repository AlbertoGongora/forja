import { useState } from 'react'
import { useApp } from '../store'
import { db } from '../db'
import { DEFAULT_AVATAR, Sprite } from '../sprites'
import { STAT_LABEL, TECHNIQUES, classOf, className, damage, type Technique } from '../engine/battle'
import { RARITY_ICON, RARITY_XP } from '../engine/encounters'
import { MEMORIES } from '../engine/story'

const FX_COLOR: Record<string, string> = { slash: '#ffffff', fire: '#ff7a2a', ice: '#9fe0ff', bolt: '#fff27a', punch: '#ffd0a0', arrow: '#d0ffd0', holy: '#fff8d0', smoke: '#9a9aa8' }

// Escena del golpe final contra el jefe del viernes
export function BossBattle({ onClose }: { onClose: () => void }) {
  const { profile: p, game, checkpoint, fights } = useApp()
  const boss = game.boss
  const [phase, setPhase] = useState<'menu' | 'attack' | 'win'>(fights[boss.weekStart] ? 'win' : 'menu')
  const [tech, setTech] = useState<Technique | null>(null)
  const [dmg, setDmg] = useState(fights[boss.weekStart]?.dmg ?? 0)
  const techs = TECHNIQUES[classOf(p)] ?? TECHNIQUES.guerrero
  const memory = MEMORIES[(game.trophies.length - 1 + MEMORIES.length) % MEMORIES.length]

  const strike = async (t: Technique) => {
    const d = damage(t, game, Date.now() % 997)
    setTech(t); setDmg(d); setPhase('attack')
    try { navigator.vibrate?.([60, 40, 120]) } catch {}
    await db.meta.put({ key: `fight:${boss.weekStart}`, value: { action: t.name, dmg: d } })
    checkpoint()
    setTimeout(() => setPhase('win'), 1900)
  }

  return (
    <div className="overlay" style={{ alignItems: 'flex-start', overflowY: 'auto' }}>
      <div className="win" style={{ marginTop: 20, padding: 8 }}>
        <div className={`battle-stage ${phase === 'attack' ? 'hit' : ''}`} style={{ ['--fx' as string]: tech ? FX_COLOR[tech.fx] : '#fff' }}>
          <div className={`bs-boss ${phase === 'win' ? 'gone' : ''} ${phase === 'attack' ? 'shake' : ''}`}><Sprite name={boss.name} size={120} flip /></div>
          <div className={`bs-hero ${phase === 'attack' ? 'lunge' : ''}`}><Sprite name={p.avatar ?? DEFAULT_AVATAR} size={72} flip /></div>
          {phase === 'attack' && <div className="bs-flash" />}
          {phase === 'attack' && tech && <div className={`bs-fx fx-${tech.fx}`} />}
          {(phase === 'attack' || phase === 'win') && dmg > 0 && <div className="bs-dmg">{dmg}</div>}
        </div>

        {phase === 'menu' && (
          <div className="win" style={{ marginTop: 8, marginBottom: 0 }}>
            <div className="small" style={{ marginBottom: 6 }}><b>{boss.name}</b> se tambalea. ¡Es tu momento, {className(p).toLowerCase()}!</div>
            {techs.map((t) => (
              <button key={t.id} className="btn ghost block" style={{ textAlign: 'left', marginBottom: 6 }} onClick={() => strike(t)}>
                <span className="cursor">{t.name}</span>
                <span className="sub small" style={{ float: 'right' }}>{STAT_LABEL[t.stat]} {game.stats[t.stat]}</span>
              </button>
            ))}
            <div className="sub small">El daño depende de tus estadísticas reales.</div>
          </div>
        )}
        {phase === 'attack' && tech && (
          <div className="win center" style={{ marginTop: 8, marginBottom: 0 }}>
            <div className="gold" style={{ fontWeight: 800 }}>¡{tech.name}!</div>
            <div className="small">{tech.line}</div>
          </div>
        )}
        {phase === 'win' && (
          <div className="win center" style={{ marginTop: 8, marginBottom: 0 }}>
            <div className="lvlup" style={{ fontSize: 22 }}>¡VICTORIA!</div>
            <div className="small">{boss.name} ha caído{fights[boss.weekStart]?.action || tech ? ` con ${tech?.name ?? fights[boss.weekStart].action}` : ''}.</div>
            {boss.rarity && <div className="mt">Botín: {RARITY_ICON[boss.rarity]} Trofeo {boss.rarity} · +{RARITY_XP[boss.rarity]} XP</div>}
            {p.rewardText && <div className="pill gold mt">🎁 Te has ganado: {p.rewardText}</div>}
            <div className="small mt" style={{ fontStyle: 'italic', color: 'var(--mp)' }}>💭 Recuerdo recuperado: «{memory}»</div>
            <button className="btn gold block mt" onClick={onClose}>Continuar</button>
          </div>
        )}
      </div>
    </div>
  )
}
