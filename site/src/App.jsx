import { useEffect, useState } from 'react'
import Background from './pages/Background.jsx'
import Oasis from './pages/Oasis.jsx'
import Implementation from './pages/Implementation.jsx'
import Code from './pages/Code.jsx'
import Graphs from './pages/Graphs.jsx'
import Results from './pages/Results.jsx'
import Future from './pages/Future.jsx'
import References from './pages/References.jsx'

const PAGES = [
  { id: 'overview', label: 'Background', C: Background },
  { id: 'oasis', label: 'OASIS', C: Oasis },
  { id: 'implementation', label: 'Implementation', C: Implementation },
  { id: 'code', label: 'Code', C: Code },
  { id: 'graphs', label: 'Data & Graphs', C: Graphs },
  { id: 'results', label: 'Results & Discussion', C: Results },
  { id: 'future', label: 'Future Directions', C: Future },
  { id: 'references', label: 'References', C: References },
]

// Hash routing (#/results, #/references/3) works on GitHub Pages with no server config.
function parseHash() {
  const [, page, sub] = window.location.hash.split('/')
  return { page: PAGES.some((p) => p.id === page) ? page : 'overview', sub }
}

export default function App() {
  const [route, setRoute] = useState(parseHash)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    const onHash = () => {
      const next = parseHash()
      setRoute((prev) => {
        if (prev.page !== next.page) window.scrollTo(0, 0)
        return next
      })
      setMobileOpen(false)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (route.page === 'references' && route.sub) {
      requestAnimationFrame(() =>
        document.getElementById(`ref-${route.sub}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      )
    }
  }, [route])

  const go = (id) => {
    window.location.hash = `/${id}`
  }
  const current = PAGES.find((p) => p.id === route.page)
  const Page = current.C
  const idx = PAGES.indexOf(current)

  return (
    <div className={`app ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <aside className="sidebar">
        <button className="collapse-btn" onClick={() => setCollapsed(true)} aria-label="Collapse sidebar">
          «
        </button>
        <div className="nav-title">Navigation</div>
        <nav className="nav" aria-label="Pages">
          {PAGES.map((p) => (
            <a key={p.id} href={`#/${p.id}`} className={`nav-item ${p.id === route.page ? 'active' : ''}`}>
              <span className="radio" aria-hidden />
              {p.label}
            </a>
          ))}
        </nav>
        <div className="sidebar-foot">
          Data: OASIS-1 &amp; OASIS-2
          <br />
          <a href={`${import.meta.env.BASE_URL}downloads/301Project.ipynb`} download>
            Download notebook
          </a>
        </div>
      </aside>
      <div className="scrim" onClick={() => setMobileOpen(false)} />

      <div className="main-wrap">
        <header className="topbar">
          {collapsed && (
            <button className="expand-btn" onClick={() => setCollapsed(false)} aria-label="Expand sidebar">
              »
            </button>
          )}
          <button className="menu-btn" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
            ☰
          </button>
          <span className="topbar-title">Regional Brain Atrophy &amp; Dementia · OASIS</span>
          <span className="topbar-spacer" />
          <a className="topbar-link" href={`${import.meta.env.BASE_URL}downloads/oasis1_project_table.csv`} download>
            OASIS-1 CSV
          </a>
          <a className="topbar-link" href={`${import.meta.env.BASE_URL}downloads/oasis2_project_table.csv`} download>
            OASIS-2 CSV
          </a>
        </header>
        <main className="content" key={route.page}>
          <Page go={go} highlight={route.sub} />
          <div className="pager">
            {idx > 0 ? (
              <a href={`#/${PAGES[idx - 1].id}`} className="pager-link">
                ← {PAGES[idx - 1].label}
              </a>
            ) : (
              <span />
            )}
            {idx < PAGES.length - 1 && (
              <a href={`#/${PAGES[idx + 1].id}`} className="pager-link next">
                {PAGES[idx + 1].label} →
              </a>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
