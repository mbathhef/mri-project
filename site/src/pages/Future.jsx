const items = [
  ['fMRI', 'fMRI imaging would enhance the amount of information we can extract, interpret, and analyze with patients.'],
  [
    'Individual Longitudinal Imaging',
    'By having access to multiple images from individual patients over time, a more accurate model could be trained to predict atrophy within an individual rather than generalizing rates across cohorts.',
  ],
  [
    'More severe cases',
    'A larger number of severely demented patients would further set apart normal brain atrophy patterns and dementia-related patterns.',
  ],
  [
    'One segmentation pipeline',
    'Use the same segmentation pipeline on both datasets, which would entail running FastSurfer on OASIS-1 too.',
  ],
  [
    'Other regression models',
    'Test whether logistic, ridge, or other higher polynomial regressions would better model the observed data.',
  ],
  [
    'Analyze specific dementia conditions',
    'Differentiate between specific neurodegenerative conditions when training future predictive models for more accurate diagnostic testing.',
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
