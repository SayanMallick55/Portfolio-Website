import { lazy, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { FiArrowDown, FiDownload } from 'react-icons/fi'
import { SceneCanvas } from '../canvas/SceneCanvas'
import { useOrbitInput } from '../../hooks/useOrbitInput'
import { socialLinks } from '../../data/socialLinks'

const MissionScene = lazy(() => import('../canvas/MissionScene'))
const camera = { position: [0, 0, 900], zoom: 1, far: 2400 }

export function Hero() {
  const [input, gestures] = useOrbitInput()
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '21%'])
  return (
    <section id="home" ref={ref} aria-labelledby="name">
      <motion.div className="planet" {...gestures} aria-hidden="true" style={{ y: reduced ? 0 : y }}>
        <div className="lunar-fallback" />
        <SceneCanvas orthographic camera={camera}>
          <MissionScene reduced={reduced} input={input} progress={scrollYProgress} container={ref} />
        </SceneCanvas>
        <div className="orbit"><i /></div>
      </motion.div>
      <div className="wrap opening">
        <div>
          <p className="eyebrow">Software engineering &amp; AI</p>
          <h1 id="name"><span><b>Sayan</b></span> <span><b>Mallick<em>.</em></b></span></h1>
          <p className="intro">Computer Science Engineering student at KIIT University and competitive programmer.</p>
          <div className="actions">
            <a href="#projects" className="primary">View projects <FiArrowDown /></a>
            <a href="/resume/Sayan_Mallick_Resume.pdf" download>Résumé <FiDownload /></a>
          </div>
        </div>
        <div className="lower">
          <div className="social">{socialLinks.map(({ label, href, icon: Icon }) => (
            <a key={label} aria-label={label} href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noreferrer"><Icon aria-hidden="true" /></a>
          ))}</div>
          <a href="#about" className="scroll">Scroll to explore <FiArrowDown /></a>
        </div>
      </div>
    </section>
  )
}
