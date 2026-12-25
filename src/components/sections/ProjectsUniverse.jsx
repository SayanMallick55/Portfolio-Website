import { useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence } from 'framer-motion'
import { projects } from '../../data/projects'
import { ProjectCard } from './projects/ProjectCard'
import { ProjectModal } from './projects/ProjectModal'

export function ProjectsUniverse() {
  const [active, setActive] = useState(null)
  const close = useCallback(() => setActive(null), [])
  function open(event, project) {
    // Safari doesn't focus clicked buttons. Remember the actual opener for focus return.
    event.currentTarget.focus({ preventScroll: true })
    setActive(project)
  }
  return (
    <section id="projects" className="wrap chapter">
      <h2>Selected work</h2>
      {projects.map(project => (
        <ProjectCard key={project.id} project={project} onSelect={event => open(event, project)} />
      ))}
      {createPortal(
        <AnimatePresence>
          {active && <ProjectModal onClose={close} project={active} />}
        </AnimatePresence>, document.body,
      )}
    </section>
  )
}
