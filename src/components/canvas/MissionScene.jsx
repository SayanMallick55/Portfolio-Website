import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { MathUtils } from 'three'
import { useMoonTexture } from './useMoonTexture'
import { advanceOrbit } from '../../hooks/useOrbitInput'

export default function MissionScene({ reduced, input, progress, container }) {
  const moon = useRef(null)
  const spin = useRef({ angle: -1.5, speed: 0.048, x: 0, y: 0 })
  const texture = useMoonTexture()
  const width = useThree(state => state.viewport.width)

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.065)
    const state = input.current
    const view = spin.current
    advanceOrbit(state, dt, reduced)
    const idle = state.pointer === null && !reduced
    view.speed = MathUtils.damp(view.speed, idle ? 0.048 : 0, 5, dt)
    if (!reduced) view.angle += view.speed * dt
    const blend = reduced ? 1 : 1 - Math.exp(-13 * dt)
    view.x += ((reduced ? 0 : state.x) - view.x) * blend
    view.y += ((reduced ? 0 : state.y) - view.y) * blend
    if (Math.abs(view.x - state.x) < 0.0001 && !reduced) view.x = state.x
    if (Math.abs(view.y - state.y) < 0.0001 && !reduced) view.y = state.y
    const scroll = reduced ? 0 : progress.get()
    const rotation = moon.current.rotation
    const yaw = view.angle + state.yaw * 4.6 + view.x * 0.62 + scroll * 0.52
    const pitch = state.pitch * 4 + view.y * 0.44 - scroll * 0.2
    rotation.y += (yaw - rotation.y) * blend
    rotation.x += (pitch - rotation.x) * blend
    moon.current.position.set(view.x * width * 0.008, -view.y * width * 0.008, 0)
    if (container.current && (view.lastX !== view.x || view.lastY !== view.y)) {
      view.lastX = view.x
      view.lastY = view.y
      container.current.style.setProperty('--look-x', view.x.toFixed(4))
      container.current.style.setProperty('--look-y', view.y.toFixed(4))
    }
  })

  return (
    <>
      <directionalLight position={[-4, 3, -1.6]} intensity={4.4} color="#fff1d8" />
      <directionalLight position={[-4, 1, -5]} intensity={5} color="#ff8136" />
      <ambientLight intensity={0.035} />
      <mesh ref={moon} rotation={[0, -1.5, -0.35]} scale={width * 0.495}>
        <sphereGeometry args={[1, 128, 96]} />
        <meshStandardMaterial map={texture} bumpMap={texture} bumpScale={0.018} roughness={1} color="#a7a49f" />
      </mesh>
    </>
  )
}
