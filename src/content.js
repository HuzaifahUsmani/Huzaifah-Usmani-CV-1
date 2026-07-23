// Single source of truth for both experiences.
// Each section carries two voices: `brain` (computational-psychiatry framing)
// and `family` (family-systems framing). The maps decide which to show.

export const profile = {
  name: 'Huzaifah Usmani',
  tagline: 'Psychology graduate — computational psychiatry & family-systems research',
  email: 'huzaifah.usmani@gmail.com',
  linkedin: 'https://www.linkedin.com/in/huzaifah-usmani-b40a46209/',
  cv: '/Huzaifah-Usmani-CV.pdf',
  location: 'Islamabad, Pakistan',
}

// order matters — this is the reveal / navigation order
export const sections = [
  {
    id: 'story',
    // brain hotspot: limbic / hippocampus (memory, origin)
    brainLabel: 'Limbic System',
    brainSub: 'Origin & motivation',
    // genogram: the grandparents — where the education ethos begins
    familyLabel: 'The Grandfather',
    familyRole: 'Where the line begins',
    title: 'My Story',
    body: `
      <p>At seventeen, in Islamabad, I watched Pakistan's drug epidemic move through people I knew —
      friends and family pulled apart by addiction, neurological decline, and the slow breakdown of the
      households around them. I had no formal outlet for it, so I spent hours reading, trying to understand
      how a brain and a family could come undone at the same time. That question became psychology for me.</p>
      <p>I grew up amid recurring crises — the 2005 earthquake, floods, economic downturns — which is why I
      keep pulling toward <em>population-level</em> outcomes rather than the single case. My grandfather treated
      education as the only path out; that ethos was handed down, and I turned it into self-imposed discipline
      (I've kept my own timetables since school). I ground the work in <em>Rizq</em> and <em>Qadr</em>: effort is
      mine to give, outcomes are written — so I chase meaning, not just results.</p>
    `,
  },
  {
    id: 'academics',
    brainLabel: 'Prefrontal Cortex',
    brainSub: 'Reasoning & training',
    familyLabel: 'The Grandmother',
    familyRole: 'The foundation',
    title: 'Academics',
    body: `
      <p><strong>BS Psychology — National University of Sciences &amp; Technology (NUST), Islamabad</strong>,
      2019–2023. Final CGPA <strong>3.81/4.0</strong>, graduated with the <strong>President's Gold Medal</strong>.</p>
      <p><strong>International Baccalaureate Diploma</strong> — Roots Millennium School, Islamabad (on scholarship).</p>
      <p>Strongest work in the quantitative and clinical-neuroscience core: Cognitive Neuroscience, Neurological
      Basis of Behavior I/II, Developmental Psychopathology, Mental Health &amp; Psychopathology I/II, Research
      Methods I/II (quant + qual), and Psychological Assessment &amp; Test Construction I/II. A professor who taught
      me across four courses described my thesis as "at par with most of the master's students."</p>
    `,
  },
  {
    id: 'thesis',
    brainLabel: 'Parietal Cortex',
    brainSub: 'Integration & analysis',
    familyLabel: 'The Mother',
    familyRole: '303 of them, studied',
    title: 'Thesis',
    body: `
      <p><strong>A quantitative study of 303 mothers in Pakistan</strong> — how maternal well-being, satisfaction
      with family life, and mother-in-law / daughter-in-law dynamics <em>mediate</em> the link between marital
      satisfaction and child outcomes, and how conflict-management and parenting styles <em>moderate</em> it.</p>
      <p>Grounded in the <strong>Double ABC-X Model of Family Stress</strong> and <strong>Bowen Family Systems
      Theory</strong>; analysed in SPSS with a full mediation / moderation design. Praised repeatedly at defense
      for design, analysis, and presentation. It's a non-WEIRD dataset with real quantitative teeth — exactly the
      kind of family-resilience evidence that cross-cultural labs are short on.</p>
    `,
  },
  {
    id: 'experience',
    brainLabel: 'Motor Cortex',
    brainSub: 'Execution & operations',
    familyLabel: 'The Father',
    familyRole: 'The provider',
    title: 'Experience',
    body: `
      <p><strong>Operations Manager — Evolve Psychiatry</strong> (US clinic), Feb 2025–present. Helped expand a
      psychiatry-only clinic into therapy, EMDR, and ADHD testing after running internal surveys to validate need;
      scaled to multiple new therapists in six months; cut onboarding time 50% (built an LMS); cut patient lead
      time by two days with data-driven process changes. Converted raw Excel into interactive Power BI dashboards.
      I got the role by cold-emailing US clinics for nine months — the CEO created the position after reading my email.</p>
      <p><strong>Senior Health Associate — Edge</strong>, 2023–2025: US/Pakistan clinic bridge; eliminated monthly
      insurance claim denials (30 → 0). <strong>The Mind Gym</strong>, 2023: hands-on with EEG scalp electrodes and
      neurofeedback biosensors. <strong>Omnicores</strong> (co-founder, 2022–2023): a psychology-AI-healthcare startup.</p>
    `,
  },
  {
    id: 'research',
    brainLabel: 'Frontal Pole',
    brainSub: 'Direction & foresight',
    familyLabel: 'Huzaifah — Index Person',
    familyRole: 'Where the line is heading',
    title: 'Research Interests',
    // two genuinely different framings by track
    body: `
      <p>I work at the intersection of <strong>psychology, healthcare operations, AI, and population-level
      outcomes</strong> — I treat mental-health delivery as logistics as much as medicine.</p>
      <ul>
        <li><strong>Computational / digital psychiatry</strong> — AI-enhanced neurofeedback and biofeedback for
        personalized treatment, and computational approaches to addiction and stress. Built on real EEG/neurofeedback
        exposure plus deployed healthcare-AI and data work.</li>
        <li><strong>Family systems &amp; displacement resilience</strong> — how family structure and community support
        mediate outcomes for at-risk and displaced populations. A direct extension of my thesis.</li>
        <li><strong>Disaster risk reduction &amp; public health in emergencies</strong> — informed by lived experience
        of Pakistani floods and earthquakes.</li>
      </ul>
      <p>Long term: bridge cognitive psychology, healthcare, and international NGOs — and bring evidence-based mental-health
      and disaster-resilience systems back to Pakistan.</p>
    `,
  },
  {
    id: 'skills',
    brainLabel: 'Cerebellum',
    brainSub: 'Skilled coordination',
    familyLabel: 'The Sibling',
    familyRole: 'What gets passed on',
    title: 'Skills',
    body: `
      <ul>
        <li><strong>Data / analytics:</strong> SQL · Power BI · SPSS · applied statistics · Excel · LLM-assisted analysis</li>
        <li><strong>Clinical / technical:</strong> EEG scalp electrodes · neurofeedback biosensors · EHR systems ·
        ophthalmic diagnostic imaging (Valeda)</li>
        <li><strong>Applied frameworks:</strong> cognitive load theory · nudge theory · intrinsic-motivation &amp;
        change-management psychology</li>
        <li><strong>Languages:</strong> English (C2) · Urdu (native)</li>
      </ul>
    `,
  },
  {
    id: 'contact',
    brainLabel: 'Brain Stem',
    brainSub: 'Connection outward',
    familyLabel: 'The Open Door',
    familyRole: 'Reach out',
    title: 'Contact',
    body: `
      <p>I'm looking for funded, research-based graduate positions — a Master's or a combined Master's+PhD track —
      in computational psychiatry or family-systems / displacement-resilience research. If your lab is a fit, I'd
      welcome the conversation.</p>
      <p>
        <a href="mailto:huzaifah.usmani@gmail.com">huzaifah.usmani@gmail.com</a><br>
        <a href="https://www.linkedin.com/in/huzaifah-usmani-b40a46209/" target="_blank" rel="noopener">LinkedIn</a><br>
        <a href="/Huzaifah-Usmani-CV.pdf" target="_blank" rel="noopener">Download CV (PDF)</a>
      </p>
    `,
  },
]
