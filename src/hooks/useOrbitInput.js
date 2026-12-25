import { useEffect, useRef } from 'react'

// Pointer events update targets only. Each scene samples them on its own frame loop.
export function useOrbitInput() {
  const input = useRef({
    pointer: null, x: 0, y: 0, yaw: 0, pitch: 0,
    vx: 0, vy: 0, moved: false, lastTime: 0,
  })

  useEffect(() => {
    function reset() {
      const state = input.current
      state.pointer = null
      state.x = state.y = state.vx = state.vy = 0
    }
    window.addEventListener('blur', reset)
    return () => window.removeEventListener('blur', reset)
  }, [])

  function start(event) {
    if (!event.isPrimary || event.button !== 0 || input.current.pointer !== null) return
    const state = input.current
    state.pointer = event.pointerId
    state.startX = state.lastX = event.clientX
    state.startY = state.lastY = event.clientY
    state.lastTime = event.timeStamp
    state.width = Math.max(1, event.currentTarget.clientWidth)
    state.vx = state.vy = 0
    state.moved = false
    event.target.setPointerCapture(event.pointerId)
  }

  function move(event) {
    const state = input.current
    if (state.pointer === null) {
      if (event.pointerType === 'touch') return
      const rect = event.currentTarget.getBoundingClientRect()
      state.x = 2 * (event.clientX - rect.left) / rect.width - 1
      state.y = 2 * (event.clientY - rect.top) / rect.height - 1
      return
    }
    if (state.pointer !== event.pointerId) return
    const dx = (event.clientX - state.lastX) / state.width
    const dy = (event.clientY - state.lastY) / state.width
    const dt = Math.max(0.008, (event.timeStamp - state.lastTime) / 1000)
    state.moved ||= Math.hypot(event.clientX - state.startX, event.clientY - state.startY) > 5
    state.yaw += dx
    state.pitch += dy
    const blend = 1 - Math.exp(-dt * 22)
    state.vx += (dx / dt - state.vx) * blend
    state.vy += (dy / dt - state.vy) * blend
    state.lastTime = event.timeStamp
    state.lastX = event.clientX
    state.lastY = event.clientY
  }

  function end(event) {
    const state = input.current
    if (state.pointer !== event.pointerId) return
    if (event.type !== 'pointerup' || event.timeStamp - state.lastTime > 90) {
      state.vx = state.vy = 0
    }
    state.pointer = null
  }

  function leave() {
    input.current.x = input.current.y = 0
  }

  return [input, {
    onPointerDown: start, onPointerMove: move, onPointerUp: end,
    onPointerCancel: end, onLostPointerCapture: end, onPointerLeave: leave,
  }]
}

export function advanceOrbit(state, dt, reduced) {
  if (state.pointer !== null) return
  const decay = reduced ? 0 : Math.exp(-4.2 * dt)
  const travel = reduced ? 0 : (1 - decay) / 4.2
  state.vx = Math.max(-1.4, Math.min(1.4, state.vx))
  state.vy = Math.max(-1.4, Math.min(1.4, state.vy))
  state.yaw += state.vx * travel
  state.pitch += state.vy * travel
  state.vx *= decay
  state.vy *= decay
}
