// Reference list, numbered as cited in the text.
export const references = [
  {
    n: 1,
    text: 'World Health Organization, “Dementia,” Oct. 26, 2026. [Online].',
    url: 'https://www.who.int/en/news-room/fact-sheets/detail/dementia',
  },
  {
    n: 2,
    text: 'National Institute on Aging, “What Is Dementia? Symptoms, Types, and Diagnosis,” Dec. 8, 2022. [Online].',
    url: 'https://www.nia.nih.gov/health/alzheimers-and-dementia/what-dementia-symptoms-types-and-diagnosis',
  },
  {
    n: 3,
    text: 'F. Mo, X. Zhao, Y. Xu, C. Tang, D. Zhang, S. Li, D. Chen, W. Li, Z. Song, and S. He, “Integrating neural decoding, memristive materials, and adaptive control frameworks for next-generation hippocampal memory prosthetics,” iScience, vol. 29, no. 9, Art. no. 117268, Sep. 2026, doi: 10.1016/j.isci.2026.117268.',
    url: 'https://doi.org/10.1016/j.isci.2026.117268',
  },
  {
    n: 4,
    text: 'Alzheimer’s Association, “Navigating Treatment Options.” [Online]. Accessed: Dec. 7, 2026.',
    url: 'https://www.alz.org/alzheimers-dementia/treatments/navigating-treatment-options',
  },
  {
    n: 5,
    text: 'O. Kusoro, M. Roche, R. Del-Pino-Casado, P. Leung, and V. Orgeta, “Time to diagnosis in dementia: A systematic review with meta-analysis,” International Journal of Geriatric Psychiatry, vol. 40, no. 7, 2025, doi: 10.1002/gps.70129.',
    url: 'https://doi.org/10.1002/gps.70129',
  },
  {
    n: 6,
    text: 'G. Lombardi et al., “Structural magnetic resonance imaging for the early diagnosis of dementia due to Alzheimer’s disease in people with mild cognitive impairment,” Cochrane Database of Systematic Reviews, no. 3, Art. no. CD009628, 2020, doi: 10.1002/14651858.CD009628.pub2.',
    url: 'https://doi.org/10.1002/14651858.CD009628.pub2',
  },
  {
    n: 7,
    text: 'J. T. O’Brien et al., “Progressive brain atrophy on serial MRI in dementia with Lewy bodies, AD, and vascular dementia,” Neurology, vol. 56, no. 10, pp. 1386–1388, May 2001, doi: 10.1212/WNL.56.10.1386.',
    url: 'https://doi.org/10.1212/WNL.56.10.1386',
  },
  {
    n: 8,
    text: 'K. B. Walhovd, A. M. Fjell, I. Reinvang, A. Lundervold, A. M. Dale, D. E. Eilertsen, B. T. Quinn, D. Salat, N. Makris, and B. Fischl, “Effects of age on volumes of cortex, white matter and subcortical structures,” Neurobiology of Aging, vol. 26, no. 9, pp. 1261–1270, Oct. 2005, doi: 10.1016/j.neurobiolaging.2005.05.020.',
    url: 'https://doi.org/10.1016/j.neurobiolaging.2005.05.020',
  },
  {
    n: 9,
    text: 'A. M. Fjell, K. B. Walhovd, L. T. Westlye, Y. Østby, C. K. Tamnes, T. L. Jernigan, A. Gamst, and A. M. Dale, “When does brain aging accelerate? Dangers of quadratic fits in cross-sectional studies,” NeuroImage, vol. 50, no. 4, pp. 1376–1383, May 2010, doi: 10.1016/j.neuroimage.2010.01.061.',
    url: 'https://doi.org/10.1016/j.neuroimage.2010.01.061',
  },
  {
    n: 10,
    text: 'A. F. Marquand, I. Rezek, J. Buitelaar, and C. F. Beckmann, “Understanding heterogeneity in clinical cohorts using normative models: beyond case-control studies,” Biological Psychiatry, vol. 80, no. 7, pp. 552–561, 2016, doi: 10.1016/j.biopsych.2015.12.023.',
    url: 'https://doi.org/10.1016/j.biopsych.2015.12.023',
  },
]

export const refByNumber = Object.fromEntries(references.map((r) => [r.n, r]))
