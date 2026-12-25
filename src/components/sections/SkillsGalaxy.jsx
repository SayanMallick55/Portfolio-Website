import { lazy, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useOrbitInput } from '../../hooks/useOrbitInput'
import { skills } from '../../data/skills'
import { SceneCanvas } from '../canvas/SceneCanvas'

const SkillGalaxyScene = lazy(() => import('./skills/SkillGalaxyScene'))
const camera = { position: [0, 0, 12], fov: 47 }

export function SkillsGalaxy() {
  const [input, gestures] = useOrbitInput()
  const [selected, setSelected] = useState(null)
  const [hovered, hover] = useState(null)
  const active = selected || hovered || skills[0]
  const reduced = useReducedMotion()

  function select(skill) {
    setSelected(skill)
    hover(null)
  }

  return (
    <section id="skills" className="wrap chapter">
      <h2>Skills galaxy</h2>
      <div className="atlas">
        <div className="sky" {...gestures} aria-hidden="true">
          <SceneCanvas camera={camera}>
            <SkillGalaxyScene {...{ active, selected, select, hover, reduced, input }} />
          </SceneCanvas>
        </div>
        <div className="selection">
          <button className="overview" aria-pressed={!selected} onClick={() => {
            input.current.yaw = input.current.pitch = 0
            input.current.vx = input.current.vy = 0
            select(null)
          }}>
            {selected ? 'Back to galaxy' : 'Galaxy overview'}
          </button>
          <div className="choices" role="group" aria-label="Choose a skill">
            {skills.map(skill => (
              <button key={skill.id} aria-pressed={selected === skill}
                onMouseEnter={() => hover(skill)} onMouseLeave={() => hover(null)}
                onFocus={() => hover(skill)} onBlur={() => hover(null)}
                onClick={() => select(skill)}>
                {skill.name}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="skill">
            <h3>{active.name}</h3>
            <p>{active.description}</p>
            <p className="stack">{active.related.join(' / ')}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
