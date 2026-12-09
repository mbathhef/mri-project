import { Cite, Figure, Stat } from '../components/ui.jsx'
import { oasis1Fits } from '../content/figures.js'

export default function Background({ go }) {
  return (
    <>
      <header className="page-title">
        <h1>Regional Brain Atrophy and Dementia: Modeling Brain Volume Across Cognitive Impairment</h1>
        <p className="lede">
          MRI-derived volumes of the frontal, parietal, temporal and occipital lobes and the hippocampus, modeled
          against age and Clinical Dementia Rating in OASIS-1 and tested on the longitudinal OASIS-2 cohort.
        </p>
      </header>
      <hr />

      <div className="two-col">
        <section>
          <h2 id="background">Background</h2>
          <p>
            For millions of people worldwide, the detrimental effects of dementia erode the cognitive functions that
            support independence, a sense of self, clear thinking, and memory <Cite n={1} />. These symptoms emerge as a
            result of once-healthy neurons ceasing to function properly, losing their connection with other brain
            cells, and dying — which can occur through a range of neurodegenerative diseases and conditions, the most
            common of which being Alzheimer’s disease <Cite n={2} />. Without established pharmacological treatments
            capable of reliably restoring lost cognition, finding treatments for patients in later stages of disease
            progression has historically been difficult <Cite n={3} />. Some disease-modifying treatments can slow
            cognitive and functional decline in early Alzheimer’s disease <Cite n={4} />; however, the average time from
            symptom onset to dementia diagnosis is 3.5 years <Cite n={5} />. Therefore, investigating disease
            progression and identifying early markers may help reduce diagnostic delays and support earlier treatment,
            care planning, and support.
          </p>
          <p>
            Given that the effects of dementia often result in changes to brain structure as well as activity, magnetic
            resonance imaging (MRI) has been widely incorporated into neurodegeneration progression studies. Although,
            isolated structural MRI measures alone are not sufficiently accurate to diagnose Alzheimer’s dementia early
            in people with mild cognitive impairment <Cite n={6} />. Using MRI to measure brain atrophy from multiple
            scans throughout time may however provide a solution. While brain atrophy is to be expected with aging,
            previous work using serial MRI to measure brain atrophy rates has found accelerating atrophy with increasing
            severity of cognitive impairment among subjects with dementia compared to healthy controls <Cite n={7} />.
          </p>
          <p>
            In this work, we build on this foundation by comparing brain atrophy patterns among cognitively healthy
            controls, participants with mild dementia symptoms, and participants with more severe dementia symptoms.
            Specifically, we use MRI-derived brain-volume measurements from the frontal, parietal, temporal, and
            occipital lobes, as well as the hippocampus, obtained from the Open Access Series of Imaging Studies (OASIS)
            I and examine their relationship with Clinical Dementia Rating (CDR) scores. With the broader goal of
            assessing whether these measurements can help track dementia-associated cognitive decline, we develop
            mathematical models to describe regional brain-volume patterns across participants with varying degrees of
            cognitive impairment. We then apply these models to OASIS II to assess how well patterns observed in OASIS I
            correspond to measurements in a separate longitudinal cohort.
          </p>
        </section>

        <aside className="side-col">
          <h2>At a Glance</h2>
          <div className="stat-grid">
            <Stat value="405" label="OASIS-1 participants" sub="first scans, ages 18–96" />
            <Stat value="150" label="OASIS-2 subjects" sub="373 visits over 1–7 years" />
            <Stat value="5" label="brain regions" sub="4 lobes + hippocampus" />
            <Stat value="−1.33 SD" label="hippocampus" sub="demented vs. healthy, first visit" />
          </div>
          <Figure
            src={oasis1Fits.hippocampus}
            title="OASIS-1 hippocampal volume vs. age"
            caption="The hippocampus is among the first regions damaged in Alzheimer’s disease. At their first OASIS-2 visit, demented participants’ hippocampi sat 1.33 SD further below the healthy curve than healthy participants’, the largest gap of the five regions."
            compact
          />
        </aside>
      </div>

      <section className="question">
        <h2>Research Question</h2>
        <p>
          Can regional brain-volume curves learned from one cross-sectional cohort (OASIS-1) describe healthy aging and
          separate people with dementia in a different, longitudinal cohort (OASIS-2)?
        </p>
        <div className="roadmap">
          {[
            ['oasis', 'OASIS', 'The two datasets and what they contain'],
            ['implementation', 'Implementation', 'Data processing, models and the normative test'],
            ['graphs', 'Data & Graphs', 'Every figure, plus an interactive explorer'],
            ['results', 'Results & Discussion', 'Key findings with tables and charts'],
            ['future', 'Future Directions', 'What we would do next'],
          ].map(([id, t, d]) => (
            <button key={id} className="roadmap-card" onClick={() => go(id)}>
              <span className="roadmap-title">{t} →</span>
              <span className="roadmap-desc">{d}</span>
            </button>
          ))}
        </div>
      </section>
    </>
  )
}
