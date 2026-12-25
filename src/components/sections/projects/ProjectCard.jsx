import { useEffect, useRef } from 'react'
import { motion, useScroll, useSpring, useTransform, useMotionTemplate } from 'framer-motion'
import { useReducedMotion } from '../../../hooks/useReducedMotion'
import { FiArrowUpRight } from 'react-icons/fi'

const layers = Array.from({ length: 3 }, (_, depth) =>
  Array.from({ length: 16 }, (_, index) => depth * 16 + index),
)
const spring = { stiffness: 105, damping: 19, mass: 0.78 }

function SculptureLayer({ indices, depth, x, y }) {
  const offset = 12 + depth * 14
  const shiftX = useTransform(x, [-1, 1], [-offset, offset])
  const shiftY = useTransform(y, [-1, 1], [-offset, offset])
  return (
    <motion.span className="stratum" style={{ x: shiftX, y: shiftY, z: (depth - 1) * 38 }}>
      {indices.map(i => <i key={i} style={{ '--i': i }} />)}
    </motion.span>
  )
}

export function ProjectCard({ onSelect, project }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const x = useSpring(0, spring)
  const y = useSpring(0, spring)
  useEffect(() => {
    if (reduced) {
      x.jump(0)
      y.jump(0)
    }
  }, [reduced, x, y])
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const tiltX = useTransform(() => reduced ? 0 : (0.5 - scrollYProgress.get()) * 37 - y.get() * 16)
  const tiltY = useTransform(x, [-1, 1], [-21, 21])
  const rotate = useTransform(scrollYProgress, [0, 1], [-37, 37])
  const scale = useTransform(scrollYProgress, [0, 0.45, 0.6, 1], [0.78, 1, 1, 0.82])
  const inset = useTransform(scrollYProgress, [0, 0.35], ['inset(17% 10%)', 'inset(0% 0%)'])
  const lightX = useTransform(x, [-1, 1], [10, 90])
  const lightY = useTransform(y, [-1, 1], [10, 90])
  const light = useMotionTemplate`radial-gradient(circle at ${lightX}% ${lightY}%, #fff3db24, transparent 55%)`
  const heading = useTransform(scrollYProgress, [0, 0.4, 1], [34, 0, -12])
  const copy = useTransform(scrollYProgress, [0, 0.45, 1], [25, 0, -6])

  function track(event) {
    if (reduced) return
    const rect = event.currentTarget.getBoundingClientRect()
    x.set((event.clientX - rect.left) * 2 / rect.width - 1)
    y.set((event.clientY - rect.top) * 2 / rect.height - 1)
  }

  function settle() {
    x.set(0)
    y.set(0)
  }

  return (
    <article ref={ref} className="work">
      <motion.button className={'art ' + project.id} style={{ clipPath: reduced ? undefined : inset }}
        onPointerDown={track} onPointerMove={track} onPointerLeave={settle} onPointerCancel={settle}
        onPointerUp={event => { if (event.pointerType !== 'mouse') settle() }}
        aria-label={'View ' + project.name + ' details'} aria-haspopup="dialog" onClick={onSelect}>
        <motion.span className="sculpture" aria-hidden="true"
          style={reduced ? undefined : { rotate, rotateX: tiltX, rotateY: tiltY, scale }}>
          {layers.map((indices, depth) => (
            <SculptureLayer key={depth} {...{ indices, depth, x, y }} />
          ))}
        </motion.span>
        <motion.span className="spotlight" aria-hidden="true" style={{ background: light }} />
      </motion.button>
      <div>
        <p className="eyebrow">{project.category}{project.status && ' · ' + project.status}</p>
        <motion.h3 style={{ y: reduced ? 0 : heading }}>{project.name}</motion.h3>
        <motion.div style={{ y: reduced ? 0 : copy }}>
          <p>{project.description}</p>
          <p className="stack">{project.techStack.join('  /  ')}</p>
        </motion.div>
        <button className="link" onClick={onSelect} aria-haspopup="dialog" aria-label={'Explore project ' + project.name}>Explore project <FiArrowUpRight /></button>
      </div>
    </article>
  )
}
