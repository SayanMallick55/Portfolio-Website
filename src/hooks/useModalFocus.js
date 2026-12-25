import { useLayoutEffect, useRef } from 'react'

export function useModalFocus(onClose) {
  const closeRef = useRef(null)
  useLayoutEffect(() => {
    const trigger = document.activeElement
    const root = document.getElementById('root')
    const panel = closeRef.current.closest('article')
    const page = document.documentElement
    const previousOverflow = page.style.overflow
    const wasInert = root.inert
    page.style.overflow = 'hidden'
    root.inert = true
    closeRef.current.focus({ preventScroll: true })
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
      if (event.key !== 'Tab') return
      const controls = panel.querySelectorAll('button, a[href]')
      const first = controls[0]
      const last = controls[controls.length - 1]
      if (!panel.contains(document.activeElement) || document.activeElement === (event.shiftKey ? first : last)) {
        event.preventDefault()
        const next = event.shiftKey ? last : first
        next.focus()
      }
    }
    window.addEventListener('keydown', handleKey)
    window.addEventListener('hashchange', onClose)
    return () => {
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('hashchange', onClose)
      page.style.overflow = previousOverflow
      root.inert = wasInert
      trigger?.focus({ preventScroll: true })
    }
  }, [onClose])
  return closeRef
}
