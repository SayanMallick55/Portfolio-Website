import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, MathUtils, MeshBasicMaterial, SphereGeometry, Vector3 } from 'three'
import { skills } from '../../../data/skills'
import { useMoonTexture } from '../../canvas/useMoonTexture'
import { advanceOrbit } from '../../../hooks/useOrbitInput'

const tints = ['#edce9c', '#aecad5', '#e28058', '#ede6cf']
const tracks = [
  { radius: 2.15, ratio: 0.81, tilt: -1.32, turn: 0.4, speed: 0.32 },
  { radius: 3.68, ratio: 0.84, tilt: -1.74, turn: -0.52, speed: 0.213 },
  { radius: 5.25, ratio: 0.88, tilt: -1.49, turn: 0.26, speed: 0.148 },
]

function createSystem() {
  return {
    planets: skills.map((skill, index) => ({
      skill, body: null, angle: index * Math.PI / 2 + Math.floor(index / 4) * 0.57,
      track: tracks[Math.floor(index / 4)],
    })),
    target: new Vector3(), destination: new Vector3(), offset: new Vector3(),
    azimuth: 0, elevation: 0.55, zoom: 0,
  }
}

export default function SkillGalaxyScene({ active, selected, select, hover, reduced, input }) {
  const texture = useMoonTexture()
  const system = useMemo(createSystem, [])
  const sun = useRef(null)
  const orbitMaterial = useMemo(() => new MeshBasicMaterial({
    color: 0x756453, side: DoubleSide, transparent: true, depthWrite: false,
  }), [])
  const sphere = useMemo(() => new SphereGeometry(1, 48, 32), [])
  useEffect(() => () => {
    sphere.dispose()
    orbitMaterial.dispose()
  }, [sphere, orbitMaterial])

  useFrame(({ camera }, delta) => {
    const dt = Math.min(delta, 0.065)
    const state = input.current
    advanceOrbit(state, dt, reduced)
    state.pitch = MathUtils.clamp(state.pitch, -0.32, 0.28)
    const blend = reduced ? 1 : 1 - Math.exp(-9 * dt)
    const follow = reduced ? 1 : 1 - Math.exp(-5 * dt)
    const yaw = -state.yaw * 4 + (reduced ? 0 : state.x * 0.31)
    const elevation = 0.55 + state.pitch * 2.6 + (reduced ? 0 : state.y * 0.15)
    system.azimuth += (yaw - system.azimuth) * blend
    system.elevation += (elevation - system.elevation) * blend
    system.zoom += ((selected ? 1 : 0) - system.zoom) * follow
    const surroundings = 1 - MathUtils.smoothstep(system.zoom, 0.42, 0.95)
    sun.current.scale.setScalar(0.54 * surroundings)
    orbitMaterial.opacity = 0.8 * surroundings

    for (const planet of system.planets) {
      const { body, track, skill } = planet
      if (!body) continue
      if (!reduced) {
        planet.angle += track.speed * dt * (1 - system.zoom * 0.9)
        body.rotation.y += dt * (0.27 + track.speed)
      }
      const x = track.radius * Math.cos(planet.angle)
      const y = track.radius * track.ratio * Math.sin(planet.angle)
      const z = y * Math.sin(track.tilt)
      body.position.set(
        x * Math.cos(track.turn) + z * Math.sin(track.turn),
        y * Math.cos(track.tilt),
        z * Math.cos(track.turn) - x * Math.sin(track.turn),
      )
      const focused = skill === selected
      const radius = skill.size * (skill === active ? 1.35 : 1.06)
      body.scale.setScalar(MathUtils.lerp(body.scale.x, radius * (focused ? 1 : surroundings), blend))
      body.visible = focused || surroundings > 0.01
      if (focused) system.destination.copy(body.position)
    }

    // Follow the orbit in world space so the camera can swing around a moving planet.
    system.target.lerp(system.destination, follow)
    system.offset.copy(system.target).multiplyScalar(system.zoom)
    const overviewDistance = 13.2 + Math.max(0, system.elevation - 0.65) * 3
    const distance = MathUtils.lerp(overviewDistance, 2.25, system.zoom)
    const horizontal = distance * Math.cos(system.elevation)
    camera.position.set(
      horizontal * Math.sin(system.azimuth),
      distance * Math.sin(system.elevation),
      horizontal * Math.cos(system.azimuth),
    ).add(system.offset)
    camera.lookAt(system.offset)
  })

  return (
    <>
      <ambientLight intensity={0.48} />
      <pointLight intensity={36} color="#ffe1bf" />
      <directionalLight position={[-5, 3, 4]} intensity={2.1} />
      <directionalLight position={[2, 1, -4]} intensity={1.2} color="#ffb47b" />
      <mesh ref={sun} geometry={sphere}>
        <meshBasicMaterial color="#ffcf95" />
      </mesh>
      <group>
        {tracks.map(track => (
          <group key={track.radius} rotation={[0, track.turn, 0]}>
            <mesh material={orbitMaterial} rotation={[track.tilt, 0, 0]} scale={[1, track.ratio, 1]}>
              <ringGeometry args={[track.radius - 0.011, track.radius + 0.011, 180]} />
            </mesh>
          </group>
        ))}
      </group>
      {system.planets.map((planet, index) => (
        <mesh key={planet.skill.id} geometry={sphere} ref={node => { planet.body = node }}
          rotation={[index * 0.1, index, 0]} scale={planet.skill.size}
          onPointerOver={event => {
            event.stopPropagation()
            if (!selected && event.pointerType === 'mouse' && !event.buttons) hover(planet.skill)
          }}
          onPointerOut={() => hover(null)}
          onClick={event => {
            event.stopPropagation()
            if (event.object.visible && !input.current.moved && event.delta < 6) select(planet.skill)
          }}>
          <meshStandardMaterial map={texture} bumpMap={texture} bumpScale={0.012}
            color={active === planet.skill ? '#ffae6c' : tints[index % 4]}
            emissive={active === planet.skill ? '#6a2507' : '#090909'} />
        </mesh>
      ))}
    </>
  )
}
