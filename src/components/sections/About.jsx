import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { journeyAchievements } from '../../data/experience'

function AboutCopy() {
  return (
    <>
      <motion.p className="statement" initial={{ y: 32 }} whileInView={{ y: 0 }} viewport={{ once: true }}>
        I like the moment a problem clicks. <span>Even more when the solution helps someone else.</span>
      </motion.p>
      <div className="story">
        <p>I’m studying for a B.Tech in Computer Science Engineering at KIIT University. Competitive programming is where I practice breaking problems down. Building software for students is where I put that practice to work.</p>
        <p>I’m exploring backend development, computer vision and machine learning. At AlgoZenith KIIT, I also lead events and bring teams together. My goal is to build software that millions of people can use.</p>
      </div>
      <dl className="facts">{journeyAchievements.map(item => (
        <div key={item.id}><dt>{item.label}</dt><dd>{item.value}</dd></div>
      ))}</dl>
    </>
  )
}

function useTorchlight(sectionRef, lightRef) {
  useEffect(() => {
    const section = sectionRef.current
    const light = lightRef.current
    const motion = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    const controller = new AbortController()
    const options = { signal: controller.signal }
    let frame = 0
    let previousTime = 0
    let pointerX = 0
    let pointerY = 0
    let x = 0
    let y = 0
    let active = false
    let keyboard = false

    function draw(time) {
      frame = 0
      // Damp only the pointer. Scrolling must move the mask origin immediately.
      const bounds = light.parentElement.getBoundingClientRect()
      const elapsed = Math.max(0, time - previousTime)
      const blend = previousTime ? 1 - Math.exp(-elapsed / 55) : 1
      previousTime = time
      x += (pointerX - x) * blend
      y += (pointerY - y) * blend
      light.style.setProperty('--beam-x', (x - bounds.left) + 'px')
      light.style.setProperty('--beam-y', (y - bounds.top) + 'px')
      if (Math.abs(pointerX - x) + Math.abs(pointerY - y) > 0.2) {
        frame = requestAnimationFrame(draw)
      }
    }

    function schedule() {
      if (active && !frame) {
        previousTime = performance.now()
        frame = requestAnimationFrame(draw)
      }
    }

    function leave() {
      active = false
      cancelAnimationFrame(frame)
      frame = 0
      light.classList.remove('lit')
    }

    function readable() {
      leave()
      section.removeAttribute('data-torch')
    }

    function onKey() {
      keyboard = true
      readable()
    }

    function follow(event) {
      if (!motion.matches || event.pointerType !== 'mouse') {
        readable()
        return
      }
      // Scrolling with the keyboard can move the section under a stationary cursor.
      if (!section.hasAttribute('data-torch')) {
        if (keyboard && event.type === 'pointerenter') return
        keyboard = false
        section.setAttribute('data-torch', '')
      }
      pointerX = event.clientX
      pointerY = event.clientY
      if (!active) {
        active = true
        previousTime = 0
        draw(performance.now())
        light.classList.add('lit')
      } else {
        schedule()
      }
    }

    section.addEventListener('pointerenter', follow, options)
    section.addEventListener('pointermove', follow, options)
    section.addEventListener('pointerleave', leave, options)
    section.addEventListener('pointercancel', leave, options)
    window.addEventListener('scroll', schedule, { ...options, passive: true })
    window.addEventListener('resize', schedule, options)
    window.addEventListener('blur', leave, options)
    window.addEventListener('keydown', onKey, options)
    motion.addEventListener('change', readable, options)
    return () => {
      controller.abort()
      readable()
    }
  }, [sectionRef, lightRef])
}

export function About() {
  const section = useRef(null)
  const light = useRef(null)
  useTorchlight(section, light)
  return (
    <section id="about" ref={section}>
      <div className="wrap chapter">
        <h2 className="eyebrow">About me</h2>
        <div className="about-copy">
          <AboutCopy />
          <div ref={light} className="about-light" aria-hidden="true">
            <AboutCopy />
          </div>
        </div>
      </div>
    </section>
  )
}
