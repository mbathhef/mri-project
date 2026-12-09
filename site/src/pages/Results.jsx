import { DataTable, Figure, Callout, Cite } from '../components/ui.jsx'
import { HBarChart, GROUPS } from '../components/charts.jsx'
import { oasis1Fits, oasis2Points, predictedVsObserved } from '../content/figures.js'

const regions = ['Frontal', 'Parietal', 'Temporal', 'Occipital', 'Hippocampus']
const rateND = [-3.44, -3.24, -2.88, -6.0, -7.9]
const rateD = [-1.64, -1.9, -2.09, -4.68, -8.6]

// Healthy OASIS-2 participants' mean z against the frozen OASIS-1 curve
const healthyZ = [0.1, -0.12, -0.28, 1.0, -0.12]
// Demented mean z minus healthy mean z at the first visit (sorted as in the text)
const diffOrder = ['Hippocampus', 'Temporal', 'Parietal', 'Occipital', 'Frontal']
const diffFirst = [-1.33, -1.16, -0.77, -0.49, -0.42]

// Notebook cell 61: parameter table (V in mm^3 per cm^3 eTIV, age in years; residual bootstrap, 1000 reps)
const paramRows = [
  ['frontal', 'nondemented', 312, '18–94', '120.92322', '−0.33035', '[−0.3607, −0.3009]', '124.09198', '−0.49301', '0.00160', '[−7.78e-05, 0.00336]', 'No', 'linear'],
  ['frontal', 'demented', 93, '62–96', '102.73247', '−0.14972', '[−0.3457, 0.0534]', '56.11581', '1.06135', '−0.00780', '[−0.0294, 0.0136]', 'No', 'linear'],
  ['parietal', 'nondemented', 312, '18–94', '76.51425', '−0.19944', '[−0.2176, −0.1804]', '77.22327', '−0.23588', '0.00036', '[−0.000727, 0.00146]', 'No', 'linear'],
  ['parietal', 'demented', 93, '62–96', '64.63728', '−0.10767', '[−0.2501, 0.03434]', '53.41884', '0.18385', '−0.00188', '[−0.0174, 0.0135]', 'No', 'linear'],
  ['temporal', 'nondemented', 312, '18–94', '75.01850', '−0.17775', '[−0.1975, −0.1589]', '75.15467', '−0.18476', '0.00007', '[−0.00102, 0.00117]', 'No', 'linear'],
  ['temporal', 'demented', 93, '62–96', '65.46532', '−0.11825', '[−0.2556, 0.02523]', '49.25437', '0.30264', '−0.00271', '[−0.0188, 0.014]', 'No', 'linear'],
  ['occipital', 'nondemented', 312, '18–94', '33.82665', '−0.09180', '[−0.1044, −0.07827]', '30.96612', '0.05452', '−0.00144', '[−0.00217, −0.000695]', 'Yes', 'quadratic'],
  ['occipital', 'demented', 93, '62–96', '33.93817', '−0.11752', '[−0.1965, −0.03064]', '49.53269', '−0.52175', '0.00260', '[−0.00704, 0.0114]', 'No', 'linear'],
  ['hippocampus', 'nondemented', 312, '18–94', '6.24649', '−0.01482', '[−0.01744, −0.01192]', '5.21193', '0.03827', '−0.00053', '[−0.000664, −0.000377]', 'Yes', 'quadratic'],
  ['hippocampus', 'demented', 93, '62–96', '7.12587', '−0.03725', '[−0.0577, −0.01858]', '11.58408', '−0.15293', '0.00074', '[−0.00144, 0.00269]', 'No', 'linear'],
]

// Notebook cell 84: deviation scores at the last visit
const lastVisit = [
  ['frontal', 'nondemented', 70, '−0.127', '[−0.50, 0.20]', '', ''],
  ['frontal', 'converted', 15, '−0.401', '[−0.86, 0.07]', '−0.274', '[−0.82, 0.33]'],
  ['frontal', 'demented', 65, '−0.622', '[−0.86, −0.37]', '−0.495', '[−0.89, −0.03]'],
  ['parietal', 'nondemented', 70, '−0.411', '[−0.80, −0.09]', '', ''],
  ['parietal', 'converted', 15, '−0.641', '[−1.12, −0.08]', '−0.230', '[−0.80, 0.42]'],
  ['parietal', 'demented', 65, '−1.280', '[−1.64, −0.93]', '−0.869', '[−1.39, −0.36]'],
  ['temporal', 'nondemented', 70, '−0.549', '[−0.82, −0.26]', '', ''],
  ['temporal', 'converted', 15, '−0.819', '[−1.32, −0.32]', '−0.269', '[−0.88, 0.33]'],
  ['temporal', 'demented', 65, '−2.067', '[−2.49, −1.66]', '−1.518', '[−2.06, −1.02]'],
  ['occipital', 'nondemented', 70, '0.811', '[0.46, 1.17]', '', ''],
  ['occipital', 'converted', 15, '0.580', '[0.05, 1.13]', '−0.231', '[−0.86, 0.43]'],
  ['occipital', 'demented', 65, '0.325', '[0.01, 0.65]', '−0.486', '[−0.99, 0.04]'],
  ['hippocampus', 'nondemented', 70, '−0.221', '[−0.46, 0.04]', '', ''],
  ['hippocampus', 'converted', 15, '−0.529', '[−0.89, −0.16]', '−0.308', '[−0.80, 0.12]'],
  ['hippocampus', 'demented', 65, '−1.830', '[−2.26, −1.44]', '−1.610', '[−2.09, −1.16]'],
]

export default function Results() {
  return (
    <>
      <h1>Results and Discussion</h1>
      <h2>Key Findings</h2>
      <p>
        We used OASIS-1, a dataset which included one scan per person ages 18-96, to build models of regional brain
        volume and then tested them against OASIS-2 data, where 150 people were scanned at least 2 times over the course
        of 1-7 years. All volumes were normalized to head size.
      </p>

      {/* ---------------------------------------------------------------- 1 */}
      <section className="finding">
        <div className="finding-num">1</div>
        <div className="finding-body">
          <h2>Brain Volume and Age in Healthy Adults</h2>
          <ul className="bullets">
            <li>Every brain region gets smaller with age</li>
            <li>The frontal, parietal, and temporal lobes atrophied at a steady rate in a linear fashion</li>
            <li>
              The occipital lobe and hippocampus atrophied faster as people got older and they were fitted to a quadratic
              curve
            </li>
          </ul>

          <h3>Healthy and Demented %Volume Loss per Decade at Age 75</h3>
          <div className="chart-and-table">
            <HBarChart
              ariaLabel="Percent volume change per decade at age 75 by region and group"
              categories={regions}
              series={[
                { key: 'nd', label: 'Nondemented', color: GROUPS.nondemented.color, values: rateND },
                { key: 'd', label: 'Demented', color: GROUPS.demented.color, values: rateD },
              ]}
              unit="%"
            />
            <DataTable
              columns={['Region', 'Nondemented', 'Demented']}
              rows={regions.map((r, i) => [r, `−${Math.abs(rateND[i]).toFixed(2)}%`, `−${Math.abs(rateD[i]).toFixed(2)}%`])}
              align={['left', 'right', 'right']}
            />
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- 2 */}
      <section className="finding">
        <div className="finding-num">2</div>
        <div className="finding-body">
          <h2>Brain Volume and Dementia (OASIS-1)</h2>
          <ul className="bullets">
            <li>
              The demented group (n=93, ages 62-96) had smaller volumes than healthy people of the same age in every
              brain region
            </li>
            <li>All the demented curves used the linear model rather than the quadratic model</li>
            <li>
              For the frontal, parietal and temporal lobes, the demented rates had wide confidence intervals that
              included 0. The group is small and only covers older ages, so the slope is hard to pin down
            </li>
          </ul>
          <div className="fig-grid two">
            <Figure src={oasis1Fits.temporal} title="OASIS-1: temporal" caption="Linear fits for both groups; the demented line sits below the healthy one." compact />
            <Figure src={oasis1Fits.hippocampus} title="OASIS-1: hippocampus" caption="Quadratic healthy curve and a lower, linear demented line." compact />
          </div>
          <details className="table-toggle">
            <summary>Full model parameter table (notebook output)</summary>
            <p className="muted small">
              V in mm³ per cm³ eTIV, age in years. 95% CIs from a residual bootstrap with 1,000 replicates.
            </p>
            <DataTable
              columns={['Region', 'Group', 'n', 'Ages', 'lin b₀', 'lin b₁', 'lin b₁ 95% CI', 'quad b₀', 'quad b₁', 'quad b₂', 'quad b₂ 95% CI', 'b₂ sig.', 'Retained']}
              rows={paramRows}
              align={['left', 'left']}
              highlightRow={(r) => r[12] === 'quadratic'}
            />
          </details>
        </div>
      </section>

      {/* ---------------------------------------------------------------- 3 */}
      <section className="finding">
        <div className="finding-num">3</div>
        <div className="finding-body">
          <h2>OASIS-2 Against the Frozen OASIS-1 Curves</h2>
          <p>
            The OASIS-1 healthy brain atrophy curves were frozen to predict each OASIS-2 visit’s volume based on age.
            Each visit was scored with a z-score <Cite n={10} />
          </p>

          <div className="two-col even">
            <div>
              <h3>Healthy Fit</h3>
              <p>Healthy OASIS-2 participants averaged z close to 0:</p>
              <HBarChart
                ariaLabel="Mean z-score of healthy OASIS-2 participants by region"
                categories={regions}
                series={[{ key: 'z', label: 'Healthy mean z', color: GROUPS.nondemented.color, values: healthyZ }]}
                domain={[-1.5, 1.5]}
              />
              <ul className="bullets tight">
                <li>frontal: 0.10</li>
                <li>parietal: −0.12</li>
                <li>hippocampus: −0.12</li>
                <li>temporal: −0.28, slightly below</li>
                <li>Occipital: 1.00 (likely offset due to difference in segmentation)</li>
              </ul>
              <p>The curves from OASIS-1 carried over to the new dataset.</p>
            </div>
            <div>
              <h3>Dementia Fit</h3>
              <p>
                At the first visit, demented participants were below the healthy group in all five regions, with every
                confidence interval excluding 0.
              </p>
              <p className="muted small">
                Differences from the healthy group (demented mean z minus healthy mean z, in standard deviations):
              </p>
              <HBarChart
                ariaLabel="Demented minus healthy mean z at first visit by region"
                categories={diffOrder}
                series={[{ key: 'd', label: 'Demented − healthy (SD)', color: GROUPS.demented.color, values: diffFirst }]}
                domain={[-1.5, 1.5]}
              />
              <ul className="bullets tight">
                <li>hippocampus −1.33</li>
                <li>temporal −1.16</li>
                <li>parietal −0.77</li>
                <li>occipital −0.49</li>
                <li>frontal −0.42</li>
              </ul>
            </div>
          </div>

          <Callout title="Regions affected first in Alzheimer’s disease">
            The hippocampus and temporal lobe, the regions affected first in Alzheimer&apos;s disease, showed the largest
            differences. By the last visit, the demented group&apos;s average was about two standard deviations below the
            healthy curve (temporal −2.07, hippocampus −1.83).
          </Callout>

          <div className="fig-grid two">
            <Figure src={oasis2Points.hippocampus} title="OASIS-2: hippocampus vs. frozen OASIS-1 curves" caption="Demented visits (red) fall well below the frozen healthy curve." compact />
            <Figure src={oasis2Points.temporal} title="OASIS-2: temporal vs. frozen OASIS-1 curves" caption="By the last visit, demented participants have the lowest mean z of any region here (−2.07)." compact />
          </div>
          <Figure {...predictedVsObserved} compact />

          <details className="table-toggle">
            <summary>Deviation scores at the last visit (notebook output)</summary>
            <DataTable
              columns={['Region', 'Group', 'n', 'Mean z', 'Mean z 95% CI', 'Mean z − nondemented', 'Difference 95% CI']}
              rows={lastVisit}
              align={['left', 'left']}
            />
          </details>
        </div>
      </section>

      <section className="conclusion" aria-labelledby="conclusion">
        <h2 id="conclusion">Conclusion</h2>
        <p>
          This project showed that regional brain volumes from MRI can capture the pattern of natural aging as well as
          the additional atrophy associated with dementia. Using OASIS-1 we built linear and quadratic regression models of
          how different lobes of the brain shrink with age in healthy individuals as well as individuals with dementia.
          When we froze the healthy aging curves and applied them to the OASIS-2 dataset, the models still managed to
          describe healthy patients well. Participants with dementia had much smaller volumes, most noticeably in the
          hippocampus and temporal lobe, the regions that are most affected by dementia and Alzheimer&apos;s disease. The main
          techniques that were used from BIOL301/300 were chi squared minimization with scipy, bootstrapped confidence
          intervals, and exploratory data analysis and visualization using pandas and matplotlib.
        </p>
      </section>
    </>
  )
}
