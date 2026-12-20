import { useEffect, useRef } from 'react'

export function useModalFocus(onClose) {
  const closeRef = useRef(null)
  useEffect(() => {
    const trigger = document.activeElement
    const root = document.getElementById('root')
    const panel = closeRef.current.closest('article')
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    root.inert = true
    closeRef.current.focus()
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab') return
      const controls = panel.querySelectorAll('button, a[href]')
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault()
        const next = event.shiftKey ? last : first
        next.focus()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      window.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
      root.inert = false
      trigger?.focus({ preventScroll: true })
    }
  }, [onClose])
  return closeRef
}
