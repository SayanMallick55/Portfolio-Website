import { Component, Suspense } from 'react'
import { createRoot, events, extend } from '@react-three/fiber'
import {
  AmbientLight, DirectionalLight, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PointLight, RingGeometry, SphereGeometry, WebGLRenderer,
} from 'three'

// Register only the elements these two scenes use so Vite can drop unrelated Three.js code.
extend({
  AmbientLight, DirectionalLight, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  PointLight, RingGeometry, SphereGeometry,
})

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onError() }
  render() { return this.state.failed ? null : this.props.children }
}

export async function createScene(canvas, context, options, onError) {
  const gl = new WebGLRenderer({ canvas, context, alpha: true })
  const root = createRoot(canvas)
  const lowPower = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4
  // R3F writes pixel dimensions onto the canvas. Its parent remains fluid on resize.
  const container = canvas.parentElement
  const size = () => ({ width: container.clientWidth, height: container.clientHeight, top: 0, left: 0 })
  try {
    await root.configure({
      ...options, events, gl, size: size(), frameloop: 'never', dpr: [1, lowPower ? 1 : 1.5],
    })
  } catch (error) {
    root.unmount()
    gl.dispose()
    throw error
  }
  let store
  const observer = new ResizeObserver(() => {
    const { width, height } = size()
    if (width && height) store?.getState().setSize(width, height)
  })
  observer.observe(container)
  return {
    invalidate() { store?.getState().invalidate() },
    render(children, mode) {
      store = root.render(
        <SceneBoundary onError={onError}>
          <Suspense fallback={null}>{children}</Suspense>
        </SceneBoundary>,
      )
      const state = store.getState()
      if (state.frameloop !== mode) state.setFrameloop(mode)
      if (mode === 'demand') state.invalidate()
    },
    dispose() {
      observer.disconnect()
      root.unmount()
      gl.dispose()
    },
  }
}
