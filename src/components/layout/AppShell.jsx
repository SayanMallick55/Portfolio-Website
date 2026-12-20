import { useEffect, useState } from 'react'
import { FiArrowUpRight, FiMenu, FiX } from 'react-icons/fi'

const sections = ['About', 'Projects', 'Skills', 'Experience', 'Contact']

export function AppShell({ children }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(entry.target.id)
      }
    }, { rootMargin: '-20% 0px -40% 0px' })
    document.querySelectorAll('main > section').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <a className="skip" href="#main-content">Skip to content</a>
      <header className={open ? 'mast open' : 'mast'} onKeyDown={event => {
        if (event.key === 'Escape') {
          setOpen(false)
          document.getElementById('menu').focus()
        }
      }} onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false)
      }}>
        <div className="wrap">
          <a className="mark" aria-label="Sayan Mallick, home" href="#home" onClick={() => setOpen(false)}>SM<span>.</span></a>
          <button id="menu" aria-controls="navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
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
      <main id="main-content">{children}</main>
    </>
  )
}
