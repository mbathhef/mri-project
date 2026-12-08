import { DataTable, Tabs, Stat, Callout } from '../components/ui.jsx'
import preview from '../data/preview.json'

const dl = (f) => `${import.meta.env.BASE_URL}downloads/${f}`

const glossary = [
  ['CDR', 'Clinical Dementia Rating', '0 = no dementia, 0.5 = very mild, 1 = mild, 2 = moderate'],
  ['MMSE', 'Mini-Mental State Examination', 'Cognitive screening score, 0–30 (lower = more impaired)'],
  ['eTIV', 'Estimated total intracranial volume', 'Head size (cm³), used to normalize regional volumes'],
  ['nWBV', 'Normalized whole-brain volume', 'Brain volume as a fraction of intracranial volume'],
  ['SES', 'Socioeconomic status', 'Hollingshead index, 1 (highest) – 5 (lowest)'],
  ['Educ', 'Education level', '1 (less than high school) – 5 (beyond college)'],
  ['ASF', 'Atlas scaling factor', 'Scaling used to register the head to the atlas'],
  ['*_total', 'Regional volume', 'Left + right volume of a region (mm³)'],
]

export default function Oasis() {
  return (
    <>
      <h1>The OASIS Datasets</h1>
      <p>
        The Open Access Series of Imaging Studies (OASIS) provides freely available MRI data with clinical and
        demographic information. We used two releases: a cross-sectional set (OASIS-1) to build our models and a
        longitudinal set (OASIS-2) to test them.
      </p>

      <div className="dataset-cards">
        <div className="dataset-card">
          <div className="dataset-tag">Training set</div>
          <h3>OASIS-1 · Cross-sectional</h3>
          <ul>
            <li>One scan session per person, ages 18–96</li>
            <li>425 sessions in our table (20 are repeat scans, removed for modeling)</li>
            <li>Regional volumes from the pre-segmented FreeSurfer files</li>
            <li>CDR available for 226 clinically assessed participants</li>
          </ul>
          <div className="stat-grid three">
            <Stat value="312" label="nondemented" sub="ages 18–94" />
            <Stat value="93" label="demented" sub="ages 62–96" />
            <Stat value="405" label="first scans" />
          </div>
        </div>
        <div className="dataset-card">
          <div className="dataset-tag test">Testing set</div>
          <h3>OASIS-2 · Longitudinal</h3>
          <ul>
            <li>150 subjects aged 60–96 at their first visit, scanned 2–5 times each</li>
            <li>373 visits; 1.0–7.2 years between first and last visit (mean 2.9)</li>
            <li>Segmented by us with FastSurfer (DKT atlas)</li>
            <li>Groups defined from each subject’s CDR over time</li>
          </ul>
          <div className="stat-grid three">
            <Stat value="70" label="nondemented" sub="183 visits" />
            <Stat value="15" label="converted" sub="42 visits" />
            <Stat value="65" label="demented" sub="148 visits" />
          </div>
        </div>
      </div>

      <h2>Preview of Dataset</h2>
      <p className="muted">
        The first rows of each table we extracted (a selection of columns). Full CSVs:{' '}
        <a href={dl('oasis1_project_table.csv')} download>
          OASIS-1 ({preview.oasis1.shape[0]} × {preview.oasis1.shape[1]})
        </a>{' '}
        ·{' '}
        <a href={dl('oasis2_project_table.csv')} download>
          OASIS-2 ({preview.oasis2.shape[0]} × {preview.oasis2.shape[1]})
        </a>
      </p>
      <Tabs
        tabs={[
          {
            label: 'OASIS-1',
            content: (
              <DataTable
                index
                columns={preview.oasis1.columns}
                rows={preview.oasis1.rows}
                align={preview.oasis1.columns.map((c) => (c === 'session_id' || c === 'demo_M/F' ? 'left' : 'right'))}
              />
            ),
          },
          {
            label: 'OASIS-2',
            content: (
              <DataTable
                index
                columns={preview.oasis2.columns}
                rows={preview.oasis2.rows}
                align={preview.oasis2.columns.map((c) =>
                  ['session_id', 'subject_id', 'group', 'demo_M/F'].includes(c) ? 'left' : 'right'
                )}
              />
            ),
          },
        ]}
      />
      <Callout title="Missing values">
        In OASIS-1, Education, SES, MMSE and CDR are missing (shown as <span className="na">None</span>) for the 199
        participants who were not clinically assessed, almost all of them young adults. Participants under 60 with a
        missing CDR are treated as nondemented (CDR = 0); no one aged 60+ was missing CDR.
      </Callout>

      <h2>Clinical Dementia Rating in OASIS-1</h2>
      <p>Among the 226 clinically assessed OASIS-1 participants, the classes are imbalanced:</p>
      <div className="stat-grid four">
        <Stat value="133" label="CDR 0" sub="no dementia" />
        <Stat value="68" label="CDR 0.5" sub="very mild" />
        <Stat value="23" label="CDR 1" sub="mild" />
        <Stat value="2" label="CDR 2" sub="moderate" />
      </div>

      <h2>Column Glossary</h2>
      <DataTable columns={['Column', 'Name', 'Meaning']} rows={glossary} align={['left', 'left', 'left']} />
    </>
  )
}
