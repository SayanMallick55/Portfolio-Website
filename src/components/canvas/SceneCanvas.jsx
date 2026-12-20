import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'

const Canvas = lazy(() => import('@react-three/fiber').then(module => ({ default: module.Canvas })))

let supportsWebGL

function canRenderScene() {
  if (supportsWebGL === undefined) {
    const context = document.createElement('canvas').getContext('webgl2')
    supportsWebGL = Boolean(context)
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return supportsWebGL
}

class SceneBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function SceneCanvas(props) {
  const ref = useRef(null)
  const [canvas, setCanvas] = useState(null)
  const reduced = useReducedMotion()
  const visible = useInView(ref)
  const visited = useInView(ref, { once: true })
  useEffect(() => {
    if (!canvas || !visible || !reduced) return
    const element = canvas.gl.domElement
    const draw = () => canvas.invalidate()
    element.addEventListener('pointermove', draw)
    draw()
    return () => element.removeEventListener('pointermove', draw)
  }, [canvas, visible, reduced])

  return (
    <div ref={ref} className="absolute inset-0">
      {visited && canRenderScene() && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <Canvas {...props} onCreated={setCanvas} dpr={[1, navigator.hardwareConcurrency <= 4 ? 1 : 1.5]}
              gl={{ alpha: true, antialias: true }}
              frameloop={visible ? (reduced ? 'demand' : 'always') : 'never'} />
          </Suspense>
        </SceneBoundary>
      )}
    </div>
  )
}
