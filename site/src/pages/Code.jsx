import { useMemo } from 'react'
import { marked } from 'marked'
import katex from 'katex'
import { CodeBlock, Figure, DataTable } from '../components/ui.jsx'
import { codeOutputs, codeGroups } from '../content/figures.js'
import cells from '../data/notebook.json'

const slug = (s) =>
  'nb-' +
  s
    .toLowerCase()
    .replace(/[`*_()[\]]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// Render notebook markdown: protect LaTeX, run marked, then typeset with KaTeX.
function renderMarkdown(src) {
  const math = []
  let text = src.replace(/^(#{1,6})(?=[^#\s])/gm, '$1 ') // "###Title" -> "### Title"
  text = text.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => {
    math.push([tex, true])
    return `@@MATH${math.length - 1}@@`
  })
  text = text.replace(/\$([^$\n]+?)\$/g, (_, tex) => {
    math.push([tex, false])
    return `@@MATH${math.length - 1}@@`
  })
  let html = marked.parse(text, { async: false })
  html = html.replace(/<(h[1-6])>(.*?)<\/\1>/g, (_, tag, inner) => {
    const plain = inner.replace(/<[^>]+>/g, '').replace(/@@MATH\d+@@/g, '')
    return `<${tag} id="${slug(plain)}">${inner}</${tag}>`
  })
  return html.replace(/@@MATH(\d+)@@/g, (_, i) => {
    const [tex, display] = math[+i]
    return katex.renderToString(tex, { displayMode: display, throwOnError: false })
  })
}

export default function Code() {
  const { blocks, toc } = useMemo(() => {
    let k = 0
    const toc = []
    const items = []
    let lastNb = null
    cells.forEach((c) => {
      // note where cells start coming from a different notebook file
      if (c.nb && c.nb !== lastNb) items.push({ n: `src-${c.n}`, kind: 'src', nb: c.nb })
      lastNb = c.nb || null
      items.push(toItem(c))
    })
    function toItem(c) {
      if (c.type === 'markdown') {
        for (const line of c.source.split('\n')) {
          const m = line.match(/^(#{1,3})\s*(.+)$/)
          if (m) toc.push({ level: m[1].length, text: m[2].replace(/[`*]/g, ''), id: slug(m[2]) })
        }
        return { n: c.n, kind: 'md', html: renderMarkdown(c.source) }
      }
      k += 1
      return { n: c.n, kind: 'code', code: c.source, label: `In [${k}]` }
    }

    // Cells that produced figures are grouped with their neighbours and shown beside an output panel.
    const blocks = []
    for (let i = 0; i < items.length; i++) {
      const group = codeGroups.find(([a]) => a === items[i].n)
      if (!group) {
        blocks.push(items[i])
        continue
      }
      const members = []
      while (i < items.length && items[i].n <= group[1]) members.push(items[i++])
      i--
      const figs = members.flatMap((c) => (codeOutputs[c.n] || []).map((f) => ({ ...f, source: c.label })))
      blocks.push({ n: `g${group[0]}`, kind: 'group', cells: members, figs })
    }
    return { blocks, toc }
  }, [])

  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  return (
    <>
      <h1>Code</h1>
      <p>
        All analysis was done in one Python notebook (<code>301Project.ipynb</code>) using NumPy, pandas, SciPy,
        scikit-learn, Matplotlib and seaborn. It has two parts:
      </p>
      <ul>
        <li>
          <b>Part 1 – Data processing (OASIS-1):</b> cleaning, exploratory plots, and linear vs. polynomial regression
          predicting CDR.
        </li>
        <li>
          <b>Part 2 – Age models and the OASIS-2 normative test:</b> head-size correction, chi-squared fitting of linear
          and quadratic age models, residual bootstrap, rate of atrophy at 75, and z-scores of OASIS-2 visits against the
          frozen OASIS-1 curves.
        </li>
      </ul>
      <p>
        The full notebook is reproduced below, cell by cell. Each plotting cell is shown with the figures it produced
        in an output panel beside it (click a figure to enlarge it).{' '}
        <a href={`${import.meta.env.BASE_URL}downloads/301Project.ipynb`} download>
          Download the notebook (.ipynb)
        </a>
      </p>

      <nav className="toc" aria-label="Notebook contents">
        <div className="toc-title">Contents</div>
        {toc.map((t, i) => (
          <button key={i} className={`toc-item l${t.level}`} onClick={() => jump(t.id)}>
            {t.text}
          </button>
        ))}
      </nav>

      <div className="notebook">
        {blocks.map((b) => {
          if (b.kind === 'md') return <div key={b.n} className="nb-md" dangerouslySetInnerHTML={{ __html: b.html }} />
          if (b.kind === 'code') return <CodeBlock key={b.n} code={b.code} label={b.label} />
          if (b.kind === 'src')
            return (
              <div key={b.n} className="nb-src">
                The next section comes from the final notebook, <code>{b.nb}</code>, and shows where the
                predicted vs. observed plots came from.
              </div>
            )
          const nums = b.figs.map((f) => f.number).filter((x) => x != null)
          const figLabel = nums.length === 0 ? '' : nums.length === 1 ? `Fig. ${nums[0]}` : `Figs. ${nums[0]}–${nums[nums.length - 1]}`
          return (
            <div key={b.n} className="nb-group">
              <div className="nb-group-code">
                {b.cells.map((c) => (
                  <CodeBlock key={c.n} code={c.code} label={c.label} />
                ))}
              </div>
              <aside className="out-panel" aria-label="Output">
                <div className="out-head">
                  <span>Output</span>
                  <span>{figLabel}</span>
                </div>
                <div className={`out-figs ${b.figs.filter((f) => !f.table).length > 1 ? 'multi' : ''}`}>
                  {b.figs.map((f) =>
                    f.table ? (
                      <div key={f.table.title} className="out-table">
                        <div className="out-table-title">
                          <span className="fig-src">{f.source}</span>
                          {f.table.title}
                        </div>
                        <DataTable
                          columns={f.table.columns}
                          rows={f.table.rows.map((r) => r.map((v) => (typeof v === 'number' ? v.toFixed(3) : v)))}
                          align={['left']}
                        />
                      </div>
                    ) : (
                    <Figure
                      key={f.src}
                      src={f.src}
                      title={f.title}
                      number={f.number}
                      caption={b.figs.filter((f) => !f.table).length === 1 ? f.caption : undefined}
                      source={f.source}
                      compact
                    />
                    ),
                  )}
                </div>
              </aside>
            </div>
          )
        })}
      </div>
    </>
  )
}
