import { useSyncExternalStore } from 'react'

const preference = window.matchMedia('(prefers-reduced-motion: reduce)')

function subscribe(update) {
  preference.addEventListener('change', update)
  return () => preference.removeEventListener('change', update)
}

// Keep both WebGL loops and motion values in sync with OS changes while the tab is open.
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => preference.matches)
}
