import { references } from '../content/references.js'

export default function References({ highlight }) {
  return (
    <>
      <h1>References</h1>
      <ol className="ref-list">
        {references.map((r) => (
          <li key={r.n} id={`ref-${r.n}`} className={highlight === String(r.n) ? 'flash' : ''}>
            <span className="ref-n">[{r.n}]</span>
            <span>
              {r.text}{' '}
              <a href={r.url} target="_blank" rel="noreferrer">
                {r.url.replace(/^https?:\/\//, '')}
              </a>
            </span>
          </li>
        ))}
      </ol>
      <h2>Data</h2>
      <p>
        Data were provided by the Open Access Series of Imaging Studies (OASIS) project:{' '}
        <a href="https://sites.wustl.edu/oasisbrains/" target="_blank" rel="noreferrer">
          OASIS-1 (cross-sectional) and OASIS-2 (longitudinal)
        </a>
        . OASIS-2 segmentations were produced with FastSurfer.
      </p>
      <h2>Acknowledgement of AI Assistance</h2>
      <p className="muted">
        As noted in the notebook, portions of the code were generated or adjusted with Claude and Google AI Overview
        (personal communications, November–December 2026).
      </p>
    </>
  )
}
