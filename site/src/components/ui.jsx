import { useEffect, useMemo, useState } from 'react'
import katex from 'katex'
import hljs from 'highlight.js/lib/core'
import python from 'highlight.js/lib/languages/python'
import { refByNumber } from '../content/references.js'

hljs.registerLanguage('python', python)

/* ---------- citations ---------- */
export function Cite({ n }) {
  const list = Array.isArray(n) ? n : [n]
  return (
    <span className="cite-group">
      {list.map((k) => (
        <a key={k} className="cite" href={`#/references/${k}`} title={refByNumber[k]?.text}>
          [{k}]
        </a>
      ))}
    </span>
  )
}

/* ---------- math ---------- */
export function M({ children, block = false }) {
  const html = useMemo(
    () => katex.renderToString(String(children), { displayMode: block, throwOnError: false }),
    [children, block]
  )
  return block ? (
    <div className="math-block" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span dangerouslySetInnerHTML={{ __html: html }} />
  )
}

/* ---------- code ---------- */
export function CodeBlock({ code, label }) {
  const html = useMemo(() => hljs.highlight(code, { language: 'python' }).value, [code])
  return (
    <div className="code-wrap">
      {label && <div className="code-label">{label}</div>}
      <pre className="code">
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
    </div>
  )
}

/* ---------- figures with lightbox ---------- */
export function Figure({ src, title, caption, number, compact = false }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <figure className={`figure ${compact ? 'compact' : ''}`}>
      <button className="figure-img" onClick={() => setOpen(true)} aria-label={`Enlarge: ${title}`}>
        <img src={src} alt={title} loading="lazy" />
      </button>
      {(title || caption) && (
        <figcaption>
          {title && (
            <strong>
              {number != null && <span className="fig-num">Figure {number}. </span>}
              {title}.
            </strong>
          )}{' '}
          {caption}
        </figcaption>
      )}
      {open && (
        <div className="lightbox" onClick={() => setOpen(false)} role="dialog" aria-label={title}>
          <img src={src} alt={title} />
          <span className="lightbox-hint">Click anywhere or press Esc to close</span>
        </div>
      )}
    </figure>
  )
}

/* ---------- tabs (underline style, like the reference site) ---------- */
export function Tabs({ tabs, initial = 0 }) {
  const [active, setActive] = useState(initial)
  return (
    <div className="tabs">
      <div className="tab-list" role="tablist">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            role="tab"
            aria-selected={i === active}
            className={`tab ${i === active ? 'active' : ''}`}
            onClick={() => setActive(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="tab-panel" role="tabpanel">
        {tabs[active].content}
      </div>
    </div>
  )
}

/* ---------- segmented pills ---------- */
export function Pills({ options, value, onChange, label }) {
  return (
    <div className="pills" role="radiogroup" aria-label={label}>
      {label && <span className="pills-label">{label}</span>}
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value
        const text = typeof o === 'string' ? o : o.label
        return (
          <button
            key={v}
            role="radio"
            aria-checked={v === value}
            className={`pill ${v === value ? 'active' : ''}`}
            onClick={() => onChange(v)}
          >
            {text}
          </button>
        )
      })}
    </div>
  )
}

/* ---------- tables ---------- */
export function DataTable({ columns, rows, index = false, align, caption, highlightRow }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        {caption && <caption>{caption}</caption>}
        <thead>
          <tr>
            {index && <th />}
            {columns.map((c, i) => (
              <th key={c} style={{ textAlign: align?.[i] || 'right' }}>
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className={highlightRow?.(r) ? 'hl' : ''}>
              {index && <td className="idx">{i}</td>}
              {r.map((v, j) => (
                <td key={j} style={{ textAlign: align?.[j] || 'right' }}>
                  {v === null || v === undefined ? <span className="na">None</span> : String(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ---------- stat tile ---------- */
export function Stat({ value, label, sub }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )
}

export function Callout({ title, children, tone = 'info' }) {
  return (
    <div className={`callout ${tone}`}>
      {title && <div className="callout-title">{title}</div>}
      <div>{children}</div>
    </div>
  )
}
