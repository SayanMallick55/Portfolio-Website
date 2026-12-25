import { experienceMissions } from '../../data/experience'
import { FiPlus } from 'react-icons/fi'

const timeline = [...experienceMissions].reverse()

export function Experience() {
  return (
    <section id="experience" className="wrap chapter">
      <h2>Experience</h2>
      {timeline.map(item => (
        <details key={item.id} name="career">
          <summary>
            <span className="duration">{item.duration}</span>
            <div><h3>{item.role}</h3><p>{item.organization}</p></div>
            <FiPlus aria-hidden="true" />
          </summary>
          <div className="history">
            <p>{item.type} · {item.location}</p>
            <p>{item.description}</p>
            <ul>{[...item.responsibilities, ...item.achievements].map(text => <li key={text}>{text}</li>)}</ul>
            <p className="stack">{item.skills.join(' / ')}</p>
          </div>
        </details>
      ))}
    </section>
  )
}
