import { useMemo } from 'react'
import { marked } from 'marked'
import katex from 'katex'
import { CodeBlock } from '../components/ui.jsx'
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
    const blocks = cells.map((c, i) => {
      if (c.type === 'markdown') {
        for (const line of c.source.split('\n')) {
          const m = line.match(/^(#{1,3})\s*(.+)$/)
          if (m) toc.push({ level: m[1].length, text: m[2].replace(/[`*]/g, ''), id: slug(m[2]) })
        }
        return { i, kind: 'md', html: renderMarkdown(c.source) }
      }
      k += 1
      return { i, kind: 'code', code: c.source, label: `In [${k}]` }
    })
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
        The full notebook is reproduced below, cell by cell. Figures produced by the plotting cells are on the Data &amp;
        Graphs page.{' '}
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
        {blocks.map((b) =>
          b.kind === 'md' ? (
            <div key={b.i} className="nb-md" dangerouslySetInnerHTML={{ __html: b.html }} />
          ) : (
            <CodeBlock key={b.i} code={b.code} label={b.label} />
          )
        )}
      </div>
    </>
  )
}
