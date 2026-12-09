import { useMemo, useState } from 'react'
import { Figure, Tabs, Pills, Stat, DataTable, M, Cite } from '../components/ui.jsx'
import { ScatterFitChart, GROUPS, curvePoints } from '../components/charts.jsx'
import {
  exploratory,
  regression,
  regionNames,
  oasis1Fits,
  oasis2Points,
  oasis2Trajectories,
  predictedVsObserved,
} from '../content/figures.js'
import fits from '../data/fits.json'
import o1 from '../data/oasis1_points.json'
import o2 from '../data/oasis2_points.json'

const cap = (s) => s[0].toUpperCase() + s.slice(1)

// linear interpolation on a sorted grid (used for the bootstrap curve uncertainty sigma_ij(age))
function interp(x, xs, ys) {
  if (x <= xs[0]) return ys[0]
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1]
  const i = Math.min(xs.length - 2, Math.floor((x - xs[0]) / (xs[1] - xs[0])))
  const t = (x - xs[i]) / (xs[i + 1] - xs[i])
  return ys[i] + t * (ys[i + 1] - ys[i])
}

function Exploratory() {
  return (
    <>
      <p>
        Exploratory plots of the 226 clinically assessed OASIS-1 participants, made before modeling to look for
        relationships between brain volume, cognition (MMSE), dementia rating (CDR) and demographics. Click any figure
        to enlarge it.
      </p>
      <Figure {...exploratory[0]} number={1} />
      <div className="fig-grid">
        {exploratory.slice(1).map((f, i) => (
          <Figure key={f.src} {...f} number={i + 2} compact />
        ))}
      </div>
    </>
  )
}

function Regression() {
  return (
    <>
      <p>
        Our first approach predicted CDR directly from all OASIS-1 features. The linear model explained about 59% of the
        variance in held-out CDR scores, while the quadratic model over-fit badly.
      </p>
      <div className="stat-grid three">
        <Stat value="0.591" label="Linear R²" sub="20% held-out test set" />
        <Stat value="0.256" label="Linear RMSE" sub="CDR units" />
        <Stat value="−2.587" label="Quadratic R²" sub="worse than predicting the mean" />
      </div>
      <div className="fig-grid two">
        {regression.map((f, i) => (
          <Figure key={f.src} {...f} number={11 + i} compact />
        ))}
      </div>
    </>
  )
}

function AgeModels() {
  const [region, setRegion] = useState('hippocampus')
  const nd = fits[region].nondemented
  const de = fits[region].demented
  return (
    <>
      <p>
        One figure per region: OASIS-1 data for both groups (points) with each group’s retained model drawn over that
        group’s sampled age range. Volumes are divided by head size (mm³ per cm³ eTIV).
      </p>
      <Pills label="Region" options={regionNames.map((r) => ({ value: r, label: cap(r) }))} value={region} onChange={setRegion} />
      <div className="fig-with-side">
        <Figure
          src={oasis1Fits[region]}
          number={13 + regionNames.indexOf(region)}
          title={`OASIS-1: ${region}`}
          caption={`Nondemented fit: ${nd.retained}; demented fit: ${de.retained}.`}
        />
        <div className="side-note">
          <h4>Retained models</h4>
          <DataTable
            columns={['Group', 'Model', 'n']}
            rows={[
              ['Nondemented', nd.retained, nd.n],
              ['Demented', de.retained, de.n],
            ]}
            align={['left', 'left', 'right']}
          />
          <p className="muted small">
            A quadratic model was kept only when the bootstrap 95% CI of its age² term excluded 0, which happened for the
            nondemented occipital lobe and hippocampus.
          </p>
        </div>
      </div>
    </>
  )
}

function Oasis2() {
  const [region, setRegion] = useState('temporal')
  const [traj, setTraj] = useState(false)
  const set = traj ? oasis2Trajectories : oasis2Points
  return (
    <>
      <p>
        OASIS-2 visits plotted against the <b>frozen</b> OASIS-1 curves (not refitted). The dark blue line is the
        OASIS-1 nondemented curve, used as the prediction for a healthy person of that age; the red line is the OASIS-1
        demented curve for reference.
      </p>
      <div className="controls-row">
        <Pills label="Region" options={regionNames.map((r) => ({ value: r, label: cap(r) }))} value={region} onChange={setRegion} />
        <label className="switch">
          <input type="checkbox" checked={traj} onChange={(e) => setTraj(e.target.checked)} />
          <span className="switch-track" />
          Connect each person’s visits
        </label>
      </div>
      <Figure
        src={set[region]}
        number={18 + regionNames.indexOf(region)}
        title={`OASIS-2: ${region} vs. frozen OASIS-1 curves`}
        caption={
          traj
            ? 'Lines join the visits of the same person, showing within-person change over 1–7 years.'
            : 'Blue = nondemented (70 subjects, 183 visits), orange = converted (15, 42), red = demented (65, 148).'
        }
      />
      <h3>All regions at once</h3>
      <Figure {...predictedVsObserved} number={23} />
    </>
  )
}

function Explorer() {
  const [region, setRegion] = useState('hippocampus')
  const [dataset, setDataset] = useState('oasis1')
  const [showLin, setShowLin] = useState(false)
  const [band, setBand] = useState('off') // 'off' | '1' | '2' | 'both' (OASIS-2 only)

  const { points, curves, groups, bands, outside } = useMemo(() => {
    const src = dataset === 'oasis1' ? o1 : o2
    const nd = fits[region].nondemented
    // z = (y - y_hat) / sqrt(sigma_ij(age)^2 + sigma_n^2), as in the notebook's normative test
    const sd = (age) => Math.sqrt(interp(age, nd.band.ages, nd.band.sigma_ij) ** 2 + nd.sigma_n ** 2)
    const yhat = (age) => nd.b[0] + nd.b[1] * age + nd.b[2] * age * age
    const points = src.map((p) => ({
      x: p.age,
      y: p[region],
      group: p.group,
      meta: {
        id: p.session_id,
        cdr: p.demo_CDR,
        visit: p.visit,
        z: dataset === 'oasis2' ? (p[region] - yhat(p.age)) / sd(p.age) : null,
      },
    }))
    const de = fits[region].demented
    const ndRange = dataset === 'oasis1' ? [nd.age_min, nd.age_max] : [60, 98.1]
    const curves = [
      {
        key: 'nd',
        label: `OASIS-1 nondemented fit (${nd.retained})${dataset === 'oasis2' ? ', frozen' : ''}`,
        color: '#9fc6ff',
        pts: curvePoints(nd.b, ...ndRange),
      },
      {
        key: 'de',
        label: `OASIS-1 demented fit (${de.retained})`,
        color: '#ff8f8f',
        dashed: true,
        pts: curvePoints(de.b, de.age_min, de.age_max),
      },
    ]
    if (showLin && nd.retained === 'quadratic')
      curves.push({
        key: 'ndlin',
        label: 'Nondemented linear model (not retained)',
        color: '#c9cdd6',
        dashed: true,
        pts: curvePoints(nd.b_lin, ...ndRange),
      })
    const keys = dataset === 'oasis1' ? ['nondemented', 'demented'] : ['nondemented', 'converted', 'demented']
    const groups = Object.fromEntries(
      keys.map((k) => [
        k,
        {
          ...GROUPS[k],
          count: dataset === 'oasis1' ? src.filter((p) => p.group === k).length : `${new Set(src.filter((p) => p.group === k).map((p) => p.subject_id)).size} subj.`,
        },
      ])
    )
    // +/- k SD bands around the frozen healthy curve (OASIS-2 view only)
    const ks = dataset !== 'oasis2' || band === 'off' ? [] : band === 'both' ? [2, 1] : [Number(band)]
    const bands = ks.map((k) => {
      const lo = []
      const hi = []
      for (let a = ndRange[0]; a <= ndRange[1] + 1e-9; a += 0.5) {
        lo.push([a, yhat(a) - k * sd(a)])
        hi.push([a, yhat(a) + k * sd(a)])
      }
      return { key: `band${k}`, label: `Healthy range ±${k} SD (|z| ≤ ${k})`, color: '#9fc6ff', opacity: k === 2 ? 0.1 : 0.17, lo, hi }
    })
    // how many visits per group fall below / above the outermost band
    const kOut = ks.length ? Math.max(...ks) : null
    const outside =
      kOut == null
        ? null
        : {
            k: kOut,
            rows: keys.map((g) => {
              const zs = points.filter((p) => p.group === g).map((p) => p.meta.z)
              return { g, n: zs.length, below: zs.filter((z) => z < -kOut).length, above: zs.filter((z) => z > kOut).length }
            }),
          }
    return { points, curves, groups, bands, outside }
  }, [region, dataset, showLin, band])

  const nd = fits[region].nondemented
  const de = fits[region].demented
  const fmtB = (b) => b.map((v, i) => (i === 2 && v === 0 ? '0' : v.toPrecision(4)))

  return (
    <>
      <p>
        Explore the data behind the figures. Points are participants (OASIS-1) or visits (OASIS-2); curves are our
        fitted OASIS-1 age models, recomputed from the CSVs with the notebook’s code. Hover a point for details and
        click a legend entry to show or hide a group.
      </p>
      <div className="controls-row">
        <Pills
          label="Dataset"
          options={[
            { value: 'oasis1', label: 'OASIS-1 (training)' },
            { value: 'oasis2', label: 'OASIS-2 (testing)' },
          ]}
          value={dataset}
          onChange={setDataset}
        />
        <Pills label="Region" options={regionNames.map((r) => ({ value: r, label: cap(r) }))} value={region} onChange={setRegion} />
      </div>
      {nd.retained === 'quadratic' && (
        <label className="switch">
          <input type="checkbox" checked={showLin} onChange={(e) => setShowLin(e.target.checked)} />
          <span className="switch-track" />
          Compare with the linear model
        </label>
      )}
      {dataset === 'oasis2' && (
        <div className="controls-row">
          <Pills
            label="Deviation band on the frozen curve"
            options={[
              { value: 'off', label: 'Off' },
              { value: '1', label: '±1 SD' },
              { value: '2', label: '±2 SD' },
              { value: 'both', label: '±1 & ±2 SD' },
            ]}
            value={band}
            onChange={setBand}
          />
        </div>
      )}
      <ScatterFitChart
        points={points}
        curves={curves}
        groups={groups}
        bands={bands}
        xLabel="Age (years)"
        yLabel={`${cap(region)} volume / eTIV (mm³ per cm³)`}
        xDomain={dataset === 'oasis1' ? [15, 100] : [58, 100]}
      />
      {dataset === 'oasis2' && (
        <p className="chart-note">
          The band is the frozen OASIS-1 nondemented curve ± <M>{String.raw`k\sqrt{\sigma_{ij}^2+\sigma_n^2}`}</M>: the same
          spread used in the z-score <Cite n={10} />, so a visit outside the ±2 SD band has |z| &gt; 2. Here{' '}
          <M>{String.raw`\sigma_n = ${nd.sigma_n.toFixed(nd.sigma_n < 1 ? 3 : 2)}`}</M> (spread of healthy OASIS-1 people around the
          curve) and <M>{String.raw`\sigma_{ij}`}</M> is the curve’s own uncertainty at each age (1,000-replicate residual
          bootstrap). Hover a visit to see its z-score.
        </p>
      )}
      {outside && (
        <DataTable
          caption={`OASIS-2 visits outside the ±${outside.k} SD band (${cap(region)})`}
          columns={['Group', 'Visits', `Below −${outside.k} SD`, `Above +${outside.k} SD`]}
          rows={outside.rows.map((r) => [
            GROUPS[r.g].label,
            r.n,
            `${r.below} (${((100 * r.below) / r.n).toFixed(0)}%)`,
            `${r.above} (${((100 * r.above) / r.n).toFixed(0)}%)`,
          ])}
          align={['left']}
        />
      )}
      <details className="table-toggle">
        <summary>Show fitted parameters as a table</summary>
        <DataTable
          columns={['Group', 'Model', 'b₀', 'b₁ (per year)', 'b₂ (per year²)', 'n', 'Ages']}
          rows={[
            ['Nondemented', nd.retained, ...fmtB(nd.b), nd.n, `${nd.age_min}–${nd.age_max}`],
            ['Demented', de.retained, ...fmtB(de.b), de.n, `${de.age_min}–${de.age_max}`],
          ]}
          align={['left', 'left']}
        />
      </details>
    </>
  )
}

const TAB_IDS = ['exploratory', 'cdr', 'oasis1', 'oasis2', 'explorer']

export default function Graphs({ highlight }) {
  const initial = Math.max(0, TAB_IDS.indexOf(highlight))
  return (
    <>
      <h1>Data &amp; Graphs</h1>
      <Tabs
        key={initial}
        initial={initial}
        tabs={[
          { label: 'Exploratory Analysis', content: <Exploratory /> },
          { label: 'Predicting CDR', content: <Regression /> },
          { label: 'OASIS-1 Age Models', content: <AgeModels /> },
          { label: 'OASIS-2 vs. Frozen Curves', content: <Oasis2 /> },
          { label: 'Interactive Explorer', content: <Explorer /> },
        ]}
      />
    </>
  )
}
