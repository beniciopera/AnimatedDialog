import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { createRoot } from 'react-dom/client'
import { Analytics } from '@vercel/analytics/react'
import { ArrowUp, BookOpen, Check, ChevronDown, LayoutGrid, Moon, ScrollText, Sun } from 'lucide-react'
import { FrameworkIcon, GitHub } from './Icons'
import { Demo, Documentation, Examples, examples } from './Documentation'
import { pagePath, pageTitle, readRoute, type Page, type Route } from './routes'
import '../src/style.css'
import './style.css'

const repository = 'https://github.com/beniciopera/AnimatedDialog'
const DownloadCount = lazy(() => import('./DownloadCount'))
const Skill = lazy(() => import('./Skill'))
type IndexEntry = { id: string; name: string }
const docsIndex: IndexEntry[] = [
  { id: 'installation', name: 'Installation' },
  { id: 'usage', name: 'Usage' },
  { id: 'api', name: 'API Reference' },
  { id: 'customization', name: 'Customization' },
]
const examplesIndex = examples.map(([id, name]) => ({ id, name }))

function isPlainClick(event: MouseEvent<HTMLAnchorElement>) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

function activeSection(entries: IndexEntry[]) {
  const first = document.getElementById(entries[0].id)!
  const threshold = parseFloat(getComputedStyle(first).scrollMarginTop) + 16
  const last = document.getElementById(entries[entries.length - 1].id)!
  const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40
  if (nearBottom && last.getBoundingClientRect().top < window.innerHeight / 2) return last.id
  for (let index = entries.length - 1; index >= 0; index--) {
    const { id } = entries[index]
    if (document.getElementById(id)!.getBoundingClientRect().top <= threshold) return id
  }
}

function ThemeSwitch() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  function toggle() {
    const theme = dark ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch { /* Private browsing */ }
    setDark(!dark)
  }
  return <button type="button" aria-label={`Theme: switch to ${dark ? 'light' : 'dark'} mode`} onClick={toggle}>
    <span className="dock-theme-icon" key={String(dark)} aria-hidden="true">
      {dark ? <Moon size={21}/> : <Sun size={21}/>}
    </span>
    <span>Theme</span>
  </button>
}

function FrameworkPicker({ vue, change }: { vue: boolean; change: (vue: boolean) => void }) {
  const menu = useRef<HTMLDivElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const [expanded, setExpanded] = useState(false)
  useEffect(() => {
    if (!expanded) return
    function outside(event: PointerEvent) {
      if (!menu.current?.contains(event.target as Node)) setExpanded(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [expanded])
  function close() {
    setExpanded(false)
    toggle.current?.focus({ preventScroll: true })
  }
  return <div className="picker" ref={menu}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setExpanded(false) }}
    onKeyDown={e => { if (e.key === 'Escape') close() }}>
    <button className="pick" aria-expanded={expanded} ref={toggle}
      onClick={() => setExpanded(!expanded)}>
      <FrameworkIcon vue={vue}/>{vue ? 'Vue' : 'React'} <ChevronDown size={15}/>
    </button>
    {expanded && <div className="options">
      {[false, true].map(value =>
        <button key={String(value)} aria-pressed={vue === value} onClick={() => {
          if (value !== vue) change(value)
          close()
        }}>
          <FrameworkIcon vue={value}/>{value ? 'Vue' : 'React'}
          {value === vue && <Check size={15}/>}
        </button>)}
    </div>}
  </div>
}

function PageIndex({ entries }: { entries: IndexEntry[] }) {
  const [active, setActive] = useState<string>()
  const index = useRef<HTMLElement>(null)

  function followSection(event: MouseEvent<HTMLAnchorElement>, id: string) {
    if (!isPlainClick(event)) return
    const section = document.getElementById(id)
    if (!section) return

    event.preventDefault()
    const hash = '#' + id
    if (location.hash !== hash) history.pushState(null, '', hash)
    section.focus({ preventScroll: true })
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    section.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth' })
  }

  useLayoutEffect(() => {
    function update() { setActive(activeSection(entries) ?? entries[0].id) }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [entries])
  useEffect(() => {
    const nav = index.current!
    if (nav.scrollWidth <= nav.clientWidth) return
    const link = nav.querySelector<HTMLElement>('[aria-current]')
    if (link) nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2
  }, [active])
  return <nav className="page-index" aria-label="On this page" ref={index}>
    {entries.map(({ id, name }) =>
      <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}
        onClick={event => followSection(event, id)}>{name}</a>)}
  </nav>
}

const dockPages = [
  { page: 'docs', label: 'Docs', Icon: BookOpen },
  { page: 'examples', label: 'Examples', Icon: LayoutGrid },
  { page: 'skills', label: 'Skills', Icon: ScrollText },
] as const

function Dock({ route, navigate }: { route: Route; navigate: (page: Page) => void }) {
  function follow(event: MouseEvent<HTMLAnchorElement>, page: Page) {
    if (!isPlainClick(event)) return
    event.preventDefault()
    navigate(page)
  }
  return <nav className="dock" aria-label="Main navigation" data-page={route.page}>
    <span className="dock-indicator" aria-hidden="true" />
    {dockPages.map(({ page, label, Icon }) =>
      <a key={page} href={pagePath(route.framework, page)} aria-current={route.page === page ? 'page' : undefined}
        onClick={event => follow(event, page)}>
        <Icon size={21} aria-hidden="true"/><span>{label}</span>
      </a>)}
    <a className="dock-github" href={repository} target="_blank" rel="noreferrer" aria-label="GitHub (opens in a new tab)">
      <GitHub/><span>GitHub</span>
    </a>
    <ThemeSwitch/>
  </nav>
}

function App() {
  const [route, setRoute] = useState(readRoute)
  const focusTitle = useRef(false)
  const vue = route.framework === 'vue'
  const framework = vue ? 'Vue' : 'React'
  const mark = `${import.meta.env.BASE_URL}${vue ? 'mark-vue.svg' : 'mark.svg'}`
  const docs = route.page === 'docs'
  const skills = route.page === 'skills'
  const entries = skills ? undefined : docs ? docsIndex : examplesIndex
  const analyticsPath = pagePath(route.framework, route.page)

  function navigate(next: Route, focus = false) {
    const path = pagePath(next.framework, next.page) + location.search + next.hash
    if (path !== location.pathname + location.search + location.hash) history.pushState(null, '', path)
    focusTitle.current = focus
    setRoute(next)
  }

  function change(next: boolean) {
    const id = entries && activeSection(entries)
    navigate({ ...route, framework: next ? 'vue' : 'react', hash: id ? '#' + id : '' })
  }
  useLayoutEffect(() => {
    const path = pagePath(route.framework, route.page)
    if (location.pathname !== path || location.hash !== route.hash) {
      history.replaceState(null, '', path + location.search + route.hash)
    }
    document.documentElement.dataset.framework = route.framework
    document.title = pageTitle(route.framework, route.page)
    document.querySelector('link[rel="icon"]')?.setAttribute('href', mark)
    const section = document.getElementById(route.hash.slice(1))
    if (section) section.scrollIntoView()
    else window.scrollTo(0, 0)
    if (focusTitle.current) document.getElementById('page-title')?.focus({ preventScroll: true })
    focusTitle.current = false
  }, [route, mark])
  useEffect(() => {
    const sync = () => setRoute(readRoute())
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  return <>
    <header>
      <div className="toolbar wrap">
        <a className="home" href={pagePath(route.framework, 'docs')} aria-label="AnimatedDialog home">
          <img src={mark} alt="" width={36} height={34} />
        </a>
        <span className="slash" />
        <FrameworkPicker vue={vue} change={change} />
        <Suspense fallback={null}><DownloadCount /></Suspense>
      </div>
    </header>
    <Dock route={route} navigate={page => navigate({ ...route, page, hash: '' }, true)}/>
    <main className="wrap content-wrap">
      {docs ? <div className="hero">
        <h1 id="page-title" tabIndex={-1}>AnimatedDialog</h1>
        <p>A high-performance native dialog for {framework}.</p>
        <Demo mode="hero" />
      </div> : <div className="examples-intro">
        <h1 id="page-title" tabIndex={-1}>{skills ? 'Skills' : 'Examples'}</h1>
        <p>{skills
          ? `Help your coding agent integrate and customize AnimatedDialog and AnimatedButton in ${framework}.`
          : `Try AnimatedDialog and explore the code for ${framework}.`}</p>
      </div>}
      {entries ? <div className="page-layout">
        <PageIndex entries={entries} />
        <div className="page-content">
          {docs ? <Documentation vue={vue}/> : <Examples vue={vue}/>}
        </div>
      </div> : <Suspense fallback={<p className="skill-content" role="status">Loading skill…</p>}>
        <Skill key={route.framework} framework={route.framework}/>
      </Suspense>}
    </main>
    <footer className="wrap">
      <span>Built by <a href="https://github.com/beniciopera">Benicio Pera</a></span>
      <a href={repository + '/blob/HEAD/LICENSE'}>MIT License</a>
      <a href="#root">Back to top <ArrowUp size={14}/></a>
    </footer>
    <Analytics route={analyticsPath} path={analyticsPath + location.search} />
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)
