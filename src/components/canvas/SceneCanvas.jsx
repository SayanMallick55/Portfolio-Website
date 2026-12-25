import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import { useReducedMotion } from '../../hooks/useReducedMotion'

let preparation

function prepareWebGL() {
  if (!window.OffscreenCanvas || !window.Worker) return
  preparation ??= new Promise(resolve => {
    const worker = new Worker(new URL('./prepareWebGL.worker.js', import.meta.url), { type: 'module' })
    const timeout = setTimeout(finish, 2500)
    function finish() {
      clearTimeout(timeout)
      worker.terminate()
      resolve()
    }
    worker.onmessage = worker.onerror = finish
  }).catch(() => {
    // Browsers that block workers may still support WebGL on the page.
  })
  return preparation
}

export function SceneCanvas({ camera, orthographic, children }) {
  const ref = useRef(null)
  const [scene, setScene] = useState(null)
  const [lost, setLost] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const [failed, setFailed] = useState(false)
  const reduced = useReducedMotion()
  const visible = useInView(ref)
  const visited = useInView(ref, { once: true })
  const active = visible && !blocked && !lost

  useEffect(() => {
    if (!visited || failed) return
    const root = document.getElementById('root')
    const update = () => setBlocked(document.hidden || root.inert)
    const observer = new MutationObserver(update)
    observer.observe(root, { attributes: true, attributeFilter: ['inert'] })
    document.addEventListener('visibilitychange', update)
    update()
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [visited, failed])

  useEffect(() => {
    if (!visited || failed) return
    const canvas = ref.current
    let disposed = false
    let renderer
    const fail = () => { if (!disposed) setFailed(true) }
    async function mount() {
      await prepareWebGL()
      if (disposed) return
      const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
      if (!context) return fail()
      const { createScene } = await import('./createScene')
      if (disposed) return
      renderer = await createScene(canvas, context, { camera, orthographic }, fail)
      if (disposed) renderer.dispose()
      else setScene(renderer)
    }
    // On touch screens, let the CSS arrival finish before starting the GPU.
    // A gesture takes priority so users can start dragging during the entrance.
    let started = false
    function start() {
      if (disposed || started) return
      started = true
      mount().catch(fail)
    }
    const frame = requestAnimationFrame(() => {
      const arrival = window.matchMedia('(pointer: coarse)').matches &&
        canvas.parentElement.getAnimations?.().find(animation => animation.animationName === 'arrival')
      if (!arrival) return start()
      canvas.addEventListener('pointerdown', start, { once: true })
      arrival.finished.then(start, start)
    })
    function pause(event) {
      event.preventDefault()
      setLost(true)
    }
    const resume = () => setLost(false)
    canvas.addEventListener('webglcontextlost', pause)
    canvas.addEventListener('webglcontextrestored', resume)
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      canvas.removeEventListener('pointerdown', start)
      canvas.removeEventListener('webglcontextlost', pause)
      canvas.removeEventListener('webglcontextrestored', resume)
      renderer?.dispose()
    }
  }, [visited, failed, camera, orthographic])

  useEffect(() => {
    if (!scene || failed) return
    scene.render(children, active ? (reduced ? 'demand' : 'always') : 'never')
  }, [active, scene, children, reduced, failed])

  return (
    <canvas ref={ref} className="absolute inset-0 size-full" hidden={lost || failed}
      onPointerMove={active && reduced ? scene?.invalidate : undefined} />
  )
}
