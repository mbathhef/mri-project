const items = [
  ['fMRI', 'fMRI imaging would enhance the amount of information we can extract, interpret, and analyze with patients'],
  [
    'Repeat healthy scans',
    'Having access to multiple images from a singular patient without dementia would help to eliminate any false diagnoses by having an understanding of normal brain atrophy patterns',
  ],
  [
    'More severe cases',
    'A larger number of severely demented patients would further set apart normal brain atrophy patterns and dementia related patterns.',
  ],
  [
    'One segmentation pipeline',
    'Use the same segmentation pipeline on both datasets, which would entail running FastSurfer on OASIS-1 too',
  ],
  [
    'Within-person change',
    'Train on change over time with a dataset that shows change within individuals over time rather than differences between people',
  ],
  [
    'Other regression models',
    'Other regression models: would a logarithmic regression work better, like the graph’s shape suggests? What about logistic, ridge, or higher order polynomial regressions? These are definitely things to consider.',
  ],
]

export default function Future() {
  return (
    <>
      <h1>Future Directions</h1>
      <div className="future-grid">
        {items.map(([t, d], i) => (
          <div key={t} className="future-card">
            <span className="future-num">{String(i + 1).padStart(2, '0')}</span>
            <h3>{t}</h3>
            <p>{d}</p>
          </div>
        ))}
      </div>
    </>
  )
}
