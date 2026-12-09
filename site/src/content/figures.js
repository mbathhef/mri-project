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

// ---------------------------------------------------------------------------
// Code page: which notebook cell (original .ipynb cell index) produced which figures.
// Figure numbers match the Data & Graphs page.
const num = (fig, n) => ({ ...fig, number: n })
export const codeOutputs = {
  22: [num(exploratory[0], 1)],
  23: [num(exploratory[1], 2)],
  24: [num(exploratory[2], 3)],
  25: [num(exploratory[3], 4)],
  26: [num(exploratory[4], 5)],
  27: [num(exploratory[5], 6)],
  28: [num(exploratory[6], 7)],
  29: [num(exploratory[7], 8)],
  30: [num(exploratory[8], 9)],
  31: [num(exploratory[9], 10)],
  34: [num(regression[0], 11)],
  37: [
    {
      src: f('nb_cell37_quadratic_actual_vs_predicted.png'),
      title: 'Actual vs. predicted CDR (quadratic model cell)',
      caption: 'Output of this cell as saved in the notebook; quadratic model test R² = −2.587.',
    },
  ],
  38: [num(regression[1], 12)],
  67: regionNames.map((r, i) => ({ src: oasis1Fits[r], title: `OASIS-1: ${r}`, number: 13 + i })),
  // QB2_final_project.ipynb, section 7d (cell 92): the figure plus the table the cell prints
  1092: [
    num(predictedVsObserved, 23),
    {
      table: {
        title: 'Mean observed − predicted volume, all visits (mm³ per cm³ eTIV)',
        columns: ['region', 'nondemented', 'converted', 'demented'],
        rows: [
          ['frontal', -0.266, -1.8, -3.293],
          ['hippocampus', -0.09, -0.177, -0.864],
          ['occipital', 2.599, 1.607, 0.904],
          ['parietal', -1.146, -1.871, -4.837],
          ['temporal', -1.745, -2.474, -7.882],
        ],
      },
    },
  ],
  86: regionNames.map((r, i) => ({ src: oasis2Points[r], title: `OASIS-2: ${r} vs. frozen OASIS-1 curves`, number: 18 + i })),
}

// Consecutive cells shown together beside one output panel: [first cell, last cell]
export const codeGroups = [
  [22, 22], // correlation heatmap
  [23, 27], // scatterplots
  [28, 31], // violin plots
  [32, 34], // linear regression of CDR
  [35, 37], // quadratic model
  [38, 38], // bias-variance trade-off
  [67, 67], // OASIS-1 fitted curves
  [86, 86], // OASIS-2 vs frozen curves
  [1092, 1092], // 7d predicted vs observed (QB2_final_project.ipynb)
]
