import { Cite, M, Callout, DataTable } from '../components/ui.jsx'

// Analysis pipeline flowchart: 8 steps, two rows of four on desktop.
const flow = [
  {
    title: 'Download OASIS',
    desc: 'OASIS-1 (cross-sectional, 425 scans) and OASIS-2 (longitudinal, 373 visits).',
  },
  {
    title: 'Segment the brain',
    split: [
      { tag: 'OASIS-1', tool: 'FreeSurfer', note: 'pre-segmented download' },
      { tag: 'OASIS-2', tool: 'FastSurfer DKT', note: 'run on our own devices', dashed: true },
    ],
  },
  {
    title: 'Extract to CSV',
    desc: 'Regional volumes per hemisphere + demographics into one table per dataset.',
    code: 'oasis1_project_table.csv',
  },
  {
    title: 'Head-size correction',
    desc: (
      <>
        Volume / eTIV: mm³ of tissue per cm³ of head size.
      </>
    ),
    code: 'V_norm = V / eTIV',
  },
  {
    title: 'Linear & quadratic age fits',
    desc: (
      <>
        χ² minimised with <code>scipy.optimize</code>, per region × group.
      </>
    ),
    code: 'fit_age_models()',
  },
  {
    title: 'Residual bootstrap',
    desc: (
      <>
        1,000 refits. <b>Keep the quadratic only if the age² term is significant</b> (95% CI of b2 excludes 0).
      </>
    ),
    code: 'residual_bootstrap()',
  },
  {
    title: 'Freeze the healthy curve',
    desc: 'OASIS-1 nondemented retained model, never refitted on OASIS-2.',
  },
  {
    title: 'Z-score OASIS-2 visits',
    desc: 'Every visit’s distance from the healthy curve at that age, in SD units.',
    code: 'oasis2[r + "_z"]',
  },
]

function Pipeline() {
  return (
    <section className="flow" aria-labelledby="flow-head">
      <div className="flow-head" id="flow-head">
        Analysis pipeline
      </div>
      <ol className="flow-grid">
        {flow.map((s, i) => (
          <li key={s.title} className={`flow-card ${i === flow.length - 1 ? 'final' : ''}`}>
            <span className="flow-num" aria-hidden>
              {i + 1}
            </span>
            <h3 className="flow-title">{s.title}</h3>
            {s.desc && <p className="flow-desc">{s.desc}</p>}
            {s.split && (
              <div className="flow-split">
                {s.split.map((d) => (
                  <div key={d.tag} className="flow-sub">
                    <span className={`flow-pill ${d.dashed ? 'dashed' : ''}`}>{d.tag}</span>
                    <span className="flow-tool">{d.tool}</span>
                    <span className="flow-note">{d.note}</span>
                  </div>
                ))}
              </div>
            )}
            {s.code && <code className="flow-code">{s.code}</code>}
          </li>
        ))}
      </ol>
    </section>
  )
}

export default function Implementation() {
  return (
    <>
      <h1>Implementation</h1>
      <Pipeline />

      <p>
        We used data from OASIS I and OASIS II, downloading freesurfer files from the website and utilizing a program to
        extract data into an orderly csv file. OASIS I involved 425 single session scans for persons aged 18-96 (and 19
        double session scans), whereas OASIS II contained 150 subjects scanned at least twice over a longitudinal
        period. This csv file was a 425 by 37 data frame, with 425 observations and 36 features (the final feature being
        our target variable), which was loaded into a data frame. OASIS I Freesurfer files - which were presegmented -
        were used as the training set, where our mathematical model was trained off of in order to predict the data in
        OASIS II, which did not have presegmented regions. To accommodate this, we used FastSurfer DKT, an open source
        segmentation software mimicking OASIS I segmentation was used to acquire brain segmentations. In this sense,
        OASIS I was used as our training set and OASIS II was used as our testing set (training and testing sets are
        terms used in an informal sense; machine learning is not performed). Within these sets, we fit a linear and a
        quadratic model using formulae found in literature <Cite n={[8, 9]} />. The parameters themselves are optimized
        to best fit the implemented coefficients of the model. Our motivation to compare a linear and a quadratic model
        had two reasons. One, the literature posed two models for use, and we wished to discover which model better
        described the OASIS II data. Two, we began initially with unpacking the OASIS I dataset, where a linear and
        quadratic model were both tested and evaluated, with the linear model performing better than the quadratic one.
        Whether this held true for the entirety of OASIS I and II in terms of predicted and actual data, was a question
        that further motivated our process of implementing two models of varying [polynomial] degree.
      </p>

      <h2>Methods in Detail</h2>
      <p className="muted">The steps below follow the order of the notebook (see the Code page for every line).</p>

      <div className="method">
        <h3>1 · First look: predicting CDR directly (OASIS-1)</h3>
        <p>
          The clinically assessed OASIS-1 participants (n = 226) were split 80/20 into train and test sets. Missing SES
          values were imputed with the most frequent value and features were standardized, both fitted on the training
          data only to avoid leakage. A linear regression and a degree-2 polynomial regression then predicted CDR from
          all features.
        </p>
        <DataTable
          columns={['Model', 'Test R²', 'Test RMSE']}
          rows={[
            ['Linear regression', '0.591', '0.256'],
            ['Quadratic (degree-2 polynomial)', '−2.587', '—'],
          ]}
          align={['left', 'right', 'right']}
        />
        <p>
          The linear model performed better; testing polynomial degrees 1–5 showed the test error rising with degree
          (over-fitting), which motivated comparing linear and quadratic forms for the regional age models.
        </p>
      </div>

      <div className="method">
        <h3>2 · Cleaning and the missing-CDR assumption</h3>
        <p>
          Only first scans were kept (20 repeat scans removed → 405 participants). CDR is missing for many young adults
          who were not clinically assessed, so participants <b>under 60 with missing CDR were treated as nondemented
          (CDR = 0)</b> (179 rows) and participants aged 60+ with missing CDR would have been excluded (0 rows). Columns
          with no information were dropped (<code>is_repeat_scan</code>, <code>demo_Hand</code> — everyone is
          right-handed, <code>head_size_source</code>, <code>demo_Delay</code>).
        </p>
        <p>
          Groups: <b>nondemented</b> = CDR 0 (n = 312, ages 18–94) and <b>demented</b> = CDR &gt; 0 (n = 93, ages
          62–96).
        </p>
      </div>

      <div className="method">
        <h3>3 · Head-size correction</h3>
        <p>People with bigger heads have bigger brains, so every regional volume is divided by head size (eTIV):</p>
        <M block>{String.raw`V_{\text{norm}} = \frac{\text{raw regional volume (mm}^3)}{\text{eTIV (cm}^3)}`}</M>
        <p>
          The unit is mm³ of tissue per cm³ of eTIV (parts per thousand of eTIV). The same correction is applied to both
          datasets.
        </p>
      </div>

      <div className="method">
        <h3>4 · Age models</h3>
        <p>
          For each region and group, two models of volume <M>V</M> against age were fitted, a quadratic model with age
          and age² as simultaneous predictors <Cite n={[8, 9]} />, and a linear model (the same with <M>b_2 = 0</M>):
        </p>
        <div className="eq-pair">
          <div>
            <div className="eq-label">Quadratic</div>
            <M block>{String.raw`V = b_0 + b_1\,\text{age} + b_2\,\text{age}^2`}</M>
          </div>
          <div>
            <div className="eq-label">Linear</div>
            <M block>{String.raw`V = b_0 + b_1\,\text{age}`}</M>
          </div>
        </div>
        <p>
          Parameters were found by minimizing the chi-squared statistic with <code>scipy.optimize.minimize</code>
          (bounded so the curve stays positive); the linear fit’s intercept and slope seed the quadratic fit:
        </p>
        <M block>{String.raw`\chi^2 = \sum_i \frac{(O_i - E_i)^2}{E_i}`}</M>
      </div>

      <div className="method">
        <h3>5 · Line or curve? Residual bootstrap</h3>
        <p>
          The curve is kept only if its <M>b_2</M> term is significant <Cite n={8} />. Residuals are resampled with
          replacement, added back to the fit and refitted, 1,000 times per model. If the 95% interval (2.5th–97.5th
          percentile) of <M>b_2</M> excludes 0, the quadratic model is retained. Only 5 of 20,000 replicates were
          dropped as invalid fits.
        </p>
        <Callout title="Age-range limitation" tone="warn">
          Quadratic fits depend on the age range sampled <Cite n={9} />. The nondemented group spans ages 18–94 but the
          demented group only 62–96, so their <M>b_1</M> and <M>b_2</M> cannot be compared directly; the curves describe
          aging only within the sampled ages.
        </Callout>
      </div>

      <div className="method">
        <h3>6 · Rate of atrophy at age 75</h3>
        <p>
          The slope of the fitted curve at age 75 <Cite n={9} />, expressed as percent volume change per decade{' '}
          <Cite n={8} />:
        </p>
        <M block>{String.raw`\frac{dV}{da} = b_1 + 2b_2\,a \qquad \%\ \text{per decade at 75} = \frac{\left.\frac{dV}{da}\right|_{75}\times 10}{V(75)}\times 100`}</M>
      </div>

      <div className="method">
        <h3>7 · OASIS-2 processing</h3>
        <p>
          Age at each visit = age at the first visit + MR delay (days) / 365.25, so the time between visits is not
          rounded to whole years. Subjects are grouped by CDR: <b>nondemented</b> (CDR 0 at every visit),{' '}
          <b>demented</b> (CDR &gt; 0 at the first visit) and <b>converted</b> (CDR 0 at the first visit, &gt; 0 later).
        </p>
        <Callout title="Segmentation caveat" tone="warn">
          OASIS-1 volumes came pre-segmented by FreeSurfer; OASIS-2 volumes were segmented with FastSurfer, which uses
          the DKT atlas. DKT has no frontal pole, temporal pole or banks of the superior temporal sulcus; those areas are
          folded into neighbouring regions of the same lobe. This difference is the likely cause of the occipital offset
          seen in the results.
        </Callout>
      </div>

      <div className="method">
        <h3>8 · Normative test: z-scores against the frozen healthy curve</h3>
        <p>
          The OASIS-1 nondemented curve for each region is <b>frozen</b> (not refitted) and used to predict every
          OASIS-2 visit’s volume from age. Each visit gets a deviation score <Cite n={10} />:
        </p>
        <M block>{String.raw`z = \frac{y - \hat{y}}{\sqrt{\sigma_{ij}^2 + \sigma_n^2}}`}</M>
        <ul>
          <li>
            <M>y</M>: actual volume; <M>{String.raw`\hat{y}`}</M>: volume predicted by the frozen curve at that age
          </li>
          <li>
            <M>{String.raw`\sigma_n`}</M>: spread of the healthy OASIS-1 residuals
          </li>
          <li>
            <M>{String.raw`\sigma_{ij}`}</M>: uncertainty of the curve at that age (spread of the 1,000 bootstrap curves)
          </li>
        </ul>
        <p>
          A negative z means a smaller volume than a healthy person of the same age. Group means and differences were
          given 95% confidence intervals by bootstrap resampling (1,000 replicates).
        </p>
      </div>
    </>
  )
}
