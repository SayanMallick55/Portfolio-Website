import { useEffect, useRef, useState } from 'react'
import { FiArrowUpRight, FiMenu, FiX } from 'react-icons/fi'

const sections = ['About', 'Projects', 'Skills', 'Experience', 'Contact']

export function AppShell({ children }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const header = useRef(null)
  useEffect(() => {
    const chapters = [...document.querySelectorAll('main > section')]
    const page = document.documentElement
    const desktop = window.matchMedia('(min-width: 721px)')
    let frame = 0
    function update() {
      frame = 0
      const atBottom = window.scrollY + window.innerHeight >= page.scrollHeight - 2
      const current = chapters.findLast(section => section.getBoundingClientRect().top <= window.innerHeight * 0.35)
      setActive(atBottom ? 'contact' : current?.id)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update)
    }
    function close() { setOpen(false) }
    // Fragment navigation on a cold load can run before React creates the target.
    const target = document.getElementById(window.location.hash.slice(1))
    if (target && window.scrollY === 0) target.scrollIntoView({ behavior: 'instant' })
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('hashchange', close)
    desktop.addEventListener('change', close)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('hashchange', close)
      desktop.removeEventListener('change', close)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    function dismiss(event) {
      if (!header.current.contains(event.target)) setOpen(false)
    }
    function escape(event) {
      if (event.key !== 'Escape') return
      setOpen(false)
      document.getElementById('menu').focus()
    }
    document.addEventListener('keydown', escape)
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('keydown', escape)
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])

  return (
    <>
      <a className="skip" href="#main-content">Skip to content</a>
      <header ref={header} className={open ? 'mast open' : 'mast'}>
        <div className="wrap">
          <a className="mark" aria-label="SM. Sayan Mallick, home" href="#home" onClick={() => setOpen(false)}>SM<span>.</span></a>
          <button id="menu" aria-controls="navigation" aria-expanded={open} onClick={event => {
            event.currentTarget.focus({ preventScroll: true })
            setOpen(!open)
          }}>
            Menu {open ? <FiX /> : <FiMenu />}
          </button>
          <nav id="navigation" aria-label="Main">
            {sections.map(label => (
              <a key={label} href={'#' + label.toLowerCase()} aria-current={active === label.toLowerCase() ? 'location' : undefined} onClick={() => setOpen(false)}>
                {label}{label === 'Contact' && <FiArrowUpRight />}
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>{children}</main>
    </>
  )
}
