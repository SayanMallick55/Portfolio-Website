import { MotionConfig } from 'framer-motion'
import { AppShell } from './components/layout/AppShell'
import { Hero } from './components/sections/Hero'
import { About } from './components/sections/About'
import { ProjectsUniverse } from './components/sections/ProjectsUniverse'
import { SkillsGalaxy } from './components/sections/SkillsGalaxy'
import { Experience } from './components/experience/Experience'
import { Contact } from './components/sections/Contact'

export default function App() {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}>
      <AppShell>
        <Hero />
        <About />
        <ProjectsUniverse />
        <SkillsGalaxy />
        <Experience />
        <Contact />
      </AppShell>
    </MotionConfig>
  )
}
