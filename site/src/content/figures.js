// Every exported notebook figure, with the notebook cell it came from and a caption.
const f = (file) => `${import.meta.env.BASE_URL}figures/${file}`

export const exploratory = [
  {
    src: f('01_figure.png'),
    title: 'Correlation heatmap of all OASIS-1 features',
    caption:
      'Pearson correlations between every feature of the clinically assessed OASIS-1 participants (n = 226). Raw regional volumes correlate strongly with each other and with head size; age and CDR correlate negatively with the head-size-normalized volumes and nWBV, and CDR correlates strongly negatively with MMSE.',
  },
  {
    src: f('02_figure.png'),
    title: 'Socioeconomic status vs. MMSE, colored by CDR',
    caption: 'Socioeconomic status (SES, 1 = highest) against Mini-Mental State Examination score; darker points have higher Clinical Dementia Rating.',
  },
  {
    src: f('03_figure.png'),
    title: 'CDR vs. MMSE',
    caption: 'Higher Clinical Dementia Rating coincides with lower MMSE scores.',
  },
  {
    src: f('04_figure.png'),
    title: 'CDR vs. total entorhinal volume',
    caption: 'Total entorhinal cortex volume (mm³) at each CDR level.',
  },
  {
    src: f('05_figure.png'),
    title: 'CDR vs. normalized whole-brain volume (nWBV)',
    caption: 'Normalized whole-brain volume shifts downward as CDR increases.',
  },
  {
    src: f('06_figure.png'),
    title: 'Age vs. total entorhinal volume',
    caption: 'Entorhinal volume (mm³) against age for the clinically assessed participants.',
  },
  {
    src: f('07_figure.png'),
    title: 'CDR by sex (violin plot)',
    caption: 'Distribution of CDR scores for female (0) and male (1) participants.',
  },
  {
    src: f('08_figure.png'),
    title: 'MMSE by CDR, split by sex (violin plot)',
    caption: 'MMSE distribution at each CDR level, female (0) vs. male (1).',
  },
  {
    src: f('09_figure.png'),
    title: 'Normalized frontal volume by CDR (violin plot)',
    caption: 'Frontal lobe volume normalized to head size at each CDR level.',
  },
  {
    src: f('10_figure.png'),
    title: 'nWBV by CDR, split by sex (violin plot)',
    caption: 'Normalized whole-brain volume at each CDR level, female (0) vs. male (1).',
  },
]

export const regression = [
  {
    src: f('11_Actual_vs_Predicted_Values.png'),
    title: 'Actual vs. predicted CDR (linear regression)',
    caption: 'Linear regression on all OASIS-1 features, evaluated on a 20% held-out test set: R² = 0.591, RMSE = 0.256.',
  },
  {
    src: f('12_Bias_Variance_Tradeoff_using_RMSE.png'),
    title: 'Bias–variance trade-off (polynomial degree 1–5)',
    caption:
      'Training RMSE falls to zero for degree ≥ 2 while testing RMSE rises: higher-degree polynomials over-fit. Degree 1 (linear) gives the lowest test error.',
  },
]

export const regionNames = ['frontal', 'parietal', 'temporal', 'occipital', 'hippocampus']

export const oasis1Fits = {
  frontal: f('13_OASIS_1__frontal.png'),
  parietal: f('14_OASIS_1__parietal.png'),
  temporal: f('15_OASIS_1__temporal.png'),
  occipital: f('16_OASIS_1__occipital.png'),
  hippocampus: f('17_OASIS_1__hippocampus.png'),
}

// Current notebook output (cell 86): OASIS-2 visits as points.
export const oasis2Points = {
  frontal: f('18_OASIS_2__frontal_vs__frozen_OASIS_1_curves.png'),
  parietal: f('19_OASIS_2__parietal_vs__frozen_OASIS_1_curves.png'),
  temporal: f('20_OASIS_2__temporal_vs__frozen_OASIS_1_curves.png'),
  occipital: f('21_OASIS_2__occipital_vs__frozen_OASIS_1_curves.png'),
  hippocampus: f('22_OASIS_2__hippocampus_vs__frozen_OASIS_1_curves.png'),
}

// Earlier export of the same plots with each person's visits joined by a line.
export const oasis2Trajectories = {
  frontal: f('19_OASIS_2__frontal_vs__frozen_OASIS_1_curves.png'),
  parietal: f('20_OASIS_2__parietal_vs__frozen_OASIS_1_curves.png'),
  temporal: f('21_OASIS_2__temporal_vs__frozen_OASIS_1_curves.png'),
  occipital: f('22_OASIS_2__occipital_vs__frozen_OASIS_1_curves.png'),
  hippocampus: f('23_OASIS_2__hippocampus_vs__frozen_OASIS_1_curves.png'),
}

export const predictedVsObserved = {
  src: f('23_frontal.png'),
  title: 'Observed OASIS-2 volume vs. volume predicted by the frozen OASIS-1 curve',
  caption:
    'Each point is one OASIS-2 visit. The dashed line is perfect agreement. Nondemented visits scatter around the line; demented visits fall below it, most clearly for the temporal lobe and hippocampus. Occipital points sit above the line (segmentation offset).',
}
