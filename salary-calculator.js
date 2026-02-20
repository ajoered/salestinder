/* ============================================================
   Hyrise Salary Calculator — App Logic
   ============================================================ */

// ---- Salary Data (EUR, European market) ----
const SALARY_DATA = {
  sdr: {
    label: 'SDR / BDR',
    levels: {
      junior:  { min: 28000, med: 34000, max: 42000, oteMin: 42000, oteMax: 62000, variable: '35%', percentile: '50th', yoe: '0–1 year' },
      mid:     { min: 34000, med: 42000, max: 52000, oteMin: 55000, oteMax: 78000, variable: '38%', percentile: '60th', yoe: '1–3 years' },
      senior:  { min: 44000, med: 54000, max: 66000, oteMin: 70000, oteMax: 100000, variable: '40%', percentile: '70th', yoe: '3+ years' },
    }
  },
  ae: {
    label: 'Account Executive',
    levels: {
      junior:  { min: 42000, med: 52000, max: 65000, oteMin: 70000, oteMax: 100000, variable: '45%', percentile: '55th', yoe: '1–2 years' },
      mid:     { min: 55000, med: 70000, max: 88000, oteMin: 95000, oteMax: 145000, variable: '50%', percentile: '65th', yoe: '2–5 years' },
      senior:  { min: 75000, med: 95000, max: 120000, oteMin: 140000, oteMax: 200000, variable: '55%', percentile: '75th', yoe: '5+ years' },
    }
  },
  manager: {
    label: 'Sales Manager',
    levels: {
      junior:  { min: 60000, med: 74000, max: 90000, oteMin: 90000, oteMax: 130000, variable: '30%', percentile: '55th', yoe: '2–4 years' },
      mid:     { min: 74000, med: 90000, max: 110000, oteMin: 110000, oteMax: 160000, variable: '32%', percentile: '65th', yoe: '4–7 years' },
      senior:  { min: 90000, med: 112000, max: 135000, oteMin: 140000, oteMax: 200000, variable: '35%', percentile: '75th', yoe: '7+ years' },
    }
  },
  vp: {
    label: 'VP / Head of Sales',
    levels: {
      junior:  { min: 90000, med: 112000, max: 135000, oteMin: 140000, oteMax: 195000, variable: '28%', percentile: '60th', yoe: '5–8 years' },
      mid:     { min: 110000, med: 135000, max: 162000, oteMin: 170000, oteMax: 240000, variable: '30%', percentile: '70th', yoe: '8–12 years' },
      senior:  { min: 140000, med: 170000, max: 210000, oteMin: 220000, oteMax: 320000, variable: '32%', percentile: '80th', yoe: '12+ years' },
    }
  },
  se: {
    label: 'Sales Engineer',
    levels: {
      junior:  { min: 55000, med: 68000, max: 82000, oteMin: 80000, oteMax: 115000, variable: '25%', percentile: '55th', yoe: '1–3 years' },
      mid:     { min: 72000, med: 88000, max: 108000, oteMin: 105000, oteMax: 150000, variable: '28%', percentile: '65th', yoe: '3–6 years' },
      senior:  { min: 92000, med: 112000, max: 135000, oteMin: 140000, oteMax: 190000, variable: '30%', percentile: '75th', yoe: '6+ years' },
    }
  },
  csm: {
    label: 'Customer Success Manager',
    levels: {
      junior:  { min: 35000, med: 44000, max: 55000, oteMin: 48000, oteMax: 70000, variable: '22%', percentile: '50th', yoe: '0–2 years' },
      mid:     { min: 48000, med: 60000, max: 74000, oteMin: 68000, oteMax: 98000, variable: '25%', percentile: '60th', yoe: '2–5 years' },
      senior:  { min: 65000, med: 80000, max: 98000, oteMin: 95000, oteMax: 135000, variable: '28%', percentile: '70th', yoe: '5+ years' },
    }
  },
  default: {
    label: 'Sales Professional',
    levels: {
      junior:  { min: 35000, med: 44000, max: 55000, oteMin: 52000, oteMax: 78000, variable: '35%', percentile: '50th', yoe: '0–2 years' },
      mid:     { min: 48000, med: 60000, max: 75000, oteMin: 78000, oteMax: 112000, variable: '40%', percentile: '60th', yoe: '2–5 years' },
      senior:  { min: 68000, med: 85000, max: 105000, oteMin: 115000, oteMax: 165000, variable: '42%', percentile: '70th', yoe: '5+ years' },
    }
  }
};

// Candidate insights templates
const CANDIDATE_INSIGHTS = {
  sdr: [
    { icon: '📈', color: 'salmon', title: 'Market Demand', value: 'Very High', detail: 'SDR roles are up 34% YoY. Companies are investing heavily in pipeline generation.' },
    { icon: '🏆', color: 'blue',   title: 'Top Industries', value: 'SaaS & FinTech', detail: 'These sectors pay 18–25% above market average for experienced SDRs.' },
    { icon: '⚡', color: 'green',  title: 'Negotiation Tip', value: 'Push OTE hard', detail: 'Commission structure matters more than base. Negotiate uncapped upside.' },
    { icon: '🎯', color: 'purple', title: 'Career Path', value: '12–18 months to AE', detail: 'Strong SDRs typically promote to AE within 18 months at high-growth companies.' },
  ],
  ae: [
    { icon: '💰', color: 'salmon', title: 'Earning Potential', value: '2× base in OTE', detail: 'Enterprise AEs at top SaaS firms frequently hit 150–200% of OTE.' },
    { icon: '🌍', color: 'blue',   title: 'Location Premium', value: '+15% in DACH', detail: 'Germany, Austria, Switzerland AEs command a 12–18% premium vs. European average.' },
    { icon: '📊', color: 'green',  title: 'Quota Attainment', value: 'Aim for 80%+', detail: 'Consistent 80%+ attainment significantly strengthens your negotiating position.' },
    { icon: '🚀', color: 'purple', title: 'Hot Segments', value: 'AI & Security', detail: 'Cybersecurity and AI SaaS AEs are seeing 20–30% salary inflation right now.' },
  ],
  manager: [
    { icon: '👥', color: 'salmon', title: 'Team Size Impact', value: 'Scales with org', detail: 'Managing 5+ reps typically unlocks a 15–25% base premium over IC roles.' },
    { icon: '📋', color: 'blue',   title: 'Equity Component', value: 'Ask for options', detail: 'Scale-ups increasingly offer 0.1–0.4% equity for early sales managers.' },
    { icon: '⏱', color: 'green',  title: 'Ramping Packages', value: '3–6 month ramp', detail: 'Negotiate guaranteed commission during ramp — industry standard is 3 months.' },
    { icon: '🎓', color: 'purple', title: 'Cert Uplift', value: '+8% avg', detail: 'Sales leadership certifications (MEDDIC, SPIN, Challenger) increase offers by ~8%.' },
  ],
  vp: [
    { icon: '🏛', color: 'salmon', title: 'Equity Is Key', value: '0.25–1.5% stake', detail: 'VP+ hires at Series B/C should expect meaningful equity. Push for 4-year vesting.' },
    { icon: '📈', color: 'blue',   title: 'Board Visibility', value: 'Report to CEO', detail: 'Roles reporting directly to the CEO or CRO command a 12–20% salary premium.' },
    { icon: '🌐', color: 'green',  title: 'GTM Scope', detail: 'Owning full GTM (not just sales) increases comp 15–25% vs. pure sales leadership.', value: 'Full GTM +20%' },
    { icon: '⚖️', color: 'purple', title: 'Counter Offer', value: '89% see one', detail: 'At VP level, almost all hires receive a counter-offer. Be prepared and stay firm.' },
  ],
  default: [
    { icon: '💡', color: 'salmon', title: 'Market Trend', value: 'Sellers Market', detail: 'Quota-carrying sales roles have 2.3× more open positions than qualified candidates.' },
    { icon: '🏆', color: 'blue',   title: 'Bonus Structure', value: 'Negotiate hard', detail: 'Many companies have flexibility of 10–20% on base when the right candidate pushes.' },
    { icon: '📊', color: 'green',  title: 'Benefits Value', value: '€8–15k/year', detail: 'Health insurance, pension, flexible leave, and equipment add substantial hidden value.' },
    { icon: '🎯', color: 'purple', title: 'Benchmark Tip', value: 'Get 3 offers', detail: 'Candidates who interview at 3+ companies earn 18% more on average at their final offer.' },
  ],
};

// Company insights templates
const COMPANY_INSIGHTS = {
  competitive: [
    { icon: '🎯', color: 'salmon', title: 'Offer Strategy', value: 'Lead market', detail: 'Top performers are 35% more productive. Paying P75 attracts and retains them.' },
    { icon: '⚡', color: 'blue',   title: 'Time-to-Hire', value: '28 days avg', detail: 'Competitive offers reduce time-to-accept by 40%, keeping your pipeline moving.' },
    { icon: '💼', color: 'green',  title: 'Retention Impact', value: '2.1× better', detail: 'Companies paying market-rate see 2× lower annual sales attrition than below-market.' },
    { icon: '📊', color: 'purple', title: 'Candidate Pools', value: '+62% applicants', detail: 'Advertising a P75 salary publicly increases qualified applicant volume by over 60%.' },
  ],
};

// ---- State ----
let currentMode = 'candidate';
let currentTab  = 'cv';

// ---- DOM Refs ----
const modeCandidateBtn   = document.getElementById('modeCandidateBtn');
const modeCompanyBtn     = document.getElementById('modeCompanyBtn');
const candidatePanel     = document.getElementById('candidatePanel');
const companyPanel       = document.getElementById('companyPanel');
const candidateAnalyzeBtn = document.getElementById('candidateAnalyzeBtn');
const companyAnalyzeBtn  = document.getElementById('companyAnalyzeBtn');
const processingOverlay  = document.getElementById('processingOverlay');
const processingTitle    = document.getElementById('processingTitle');
const uploadSection      = document.getElementById('uploadSection');
const resultsSection     = document.getElementById('resultsSection');
const resetBtn           = document.getElementById('resetBtn');

// Candidate inputs
const candidateFile      = document.getElementById('candidateFile');
const candidateFileName  = document.getElementById('candidateFileName');
const candidateDropZone  = document.getElementById('candidateDropZone');
const linkedinUrl        = document.getElementById('linkedinUrl');
const candidateRole      = document.getElementById('candidateRole');

// Company inputs
const companyFile        = document.getElementById('companyFile');
const companyFileName    = document.getElementById('companyFileName');
const companyDropZone    = document.getElementById('companyDropZone');
const companyRole        = document.getElementById('companyRole');

// Results
const resultsBadge       = document.getElementById('resultsBadge');
const resultsSub         = document.getElementById('resultsSub');
const roleTag            = document.getElementById('roleTag');
const seniorityTag       = document.getElementById('seniorityTag');
const minSalary          = document.getElementById('minSalary');
const medSalary          = document.getElementById('medSalary');
const maxSalary          = document.getElementById('maxSalary');
const oteRange           = document.getElementById('oteRange');
const variableComp       = document.getElementById('variableComp');
const marketPercentile   = document.getElementById('marketPercentile');
const bandFill           = document.getElementById('bandFill');
const bandMarker         = document.getElementById('bandMarker');
const insightsGrid       = document.getElementById('insightsGrid');
const competitivenessCard = document.getElementById('competitivenessCard');
const ctaHeadline        = document.getElementById('ctaHeadline');
const ctaBody            = document.getElementById('ctaBody');

// ---- Mode Switch ----
modeCandidateBtn.addEventListener('click', () => switchMode('candidate'));
modeCompanyBtn.addEventListener('click',   () => switchMode('company'));

function switchMode(mode) {
  currentMode = mode;
  modeCandidateBtn.classList.toggle('active', mode === 'candidate');
  modeCompanyBtn.classList.toggle('active',   mode === 'company');
  candidatePanel.classList.toggle('hidden', mode !== 'candidate');
  companyPanel.classList.toggle('hidden',   mode !== 'company');
}

// ---- Input Tabs ----
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentTab = btn.dataset.tab;
    document.getElementById('cvTab').classList.toggle('hidden', currentTab !== 'cv');
    document.getElementById('linkedinTab').classList.toggle('hidden', currentTab !== 'linkedin');
  });
});

// ---- File Upload ----
function setupDropZone(dropZone, fileInput, fileNameEl) {
  dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
  dropZone.addEventListener('dragleave', ()  => dropZone.classList.remove('drag-over'));
  dropZone.addEventListener('drop', e => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file, dropZone, fileNameEl);
  });
  fileInput.addEventListener('change', () => {
    if (fileInput.files[0]) handleFile(fileInput.files[0], dropZone, fileNameEl);
  });
}

function handleFile(file, dropZone, fileNameEl) {
  fileNameEl.textContent = '✓  ' + file.name;
  fileNameEl.classList.remove('hidden');
  dropZone.classList.add('has-file');
}

setupDropZone(candidateDropZone, candidateFile, candidateFileName);
setupDropZone(companyDropZone,   companyFile,   companyFileName);

// ---- Role Detection ----
function detectRole(text) {
  const t = (text || '').toLowerCase();
  if (/\bvp\b|vice president|head of sales|cro|chief revenue/.test(t))   return 'vp';
  if (/\bmanager\b|team lead|director|lead/.test(t))                      return 'manager';
  if (/\bsales engineer\b|solution.?engineer|pre.?sales/.test(t))         return 'se';
  if (/\bcustomer success\b|csm\b|account manager/.test(t))               return 'csm';
  if (/\bsdr\b|bdr\b|business development rep|sales dev/.test(t))         return 'sdr';
  if (/\baccount executive\b|\bae\b|enterprise sales|closing/.test(t))    return 'ae';
  return 'default';
}

function detectLevel(text) {
  const t = (text || '').toLowerCase();
  if (/senior|sr\.|principal|lead|director|vp|head|chief|10[\s+]year|8[\s+]year/.test(t)) return 'senior';
  if (/mid[\s-]?level|2[\s+]year|3[\s+]year|4[\s+]year|5[\s+]year|experienced/.test(t))   return 'mid';
  return 'junior';
}

function gatherCandidateSignals() {
  const fileName   = candidateFile.files[0]?.name || '';
  const urlText    = linkedinUrl.value;
  const roleText   = candidateRole.value;
  return `${fileName} ${urlText} ${roleText}`;
}

function gatherCompanySignals() {
  const fileName   = companyFile.files[0]?.name || '';
  const roleText   = companyRole.value;
  const industry   = document.getElementById('companyIndustry').value;
  const stage      = document.getElementById('companyStage').value;
  return `${fileName} ${roleText} ${industry} ${stage}`;
}

function fmt(num) {
  return '€' + num.toLocaleString('de-DE');
}

// ---- Analysis Trigger ----
candidateAnalyzeBtn.addEventListener('click', () => runAnalysis('candidate'));
companyAnalyzeBtn.addEventListener('click',   () => runAnalysis('company'));

function runAnalysis(mode) {
  const hasFile  = mode === 'candidate' ? !!candidateFile.files[0] : !!companyFile.files[0];
  const hasUrl   = mode === 'candidate' && linkedinUrl.value.trim().length > 10;
  const hasRole  = mode === 'candidate' ? candidateRole.value.trim() : companyRole.value.trim();

  if (!hasFile && !hasUrl && !hasRole) {
    shakeBtn(mode === 'candidate' ? candidateAnalyzeBtn : companyAnalyzeBtn);
    return;
  }

  const signals = mode === 'candidate' ? gatherCandidateSignals() : gatherCompanySignals();
  const role    = detectRole(signals);
  const level   = detectLevel(signals);

  showProcessing(mode);
  simulateProcessing(() => renderResults(mode, role, level));
}

function shakeBtn(btn) {
  btn.style.animation = 'none';
  btn.style.transform = 'translateX(0)';
  void btn.offsetWidth;
  btn.style.transition = 'none';

  let shakes = 0;
  const interval = setInterval(() => {
    btn.style.transform = shakes % 2 === 0 ? 'translateX(6px)' : 'translateX(-6px)';
    shakes++;
    if (shakes > 5) {
      clearInterval(interval);
      btn.style.transform = '';
      btn.style.transition = '';
    }
  }, 60);
}

// ---- Processing Animation ----
function showProcessing(mode) {
  processingTitle.textContent = mode === 'candidate'
    ? 'Analysing your profile…'
    : 'Benchmarking this role…';
  processingOverlay.classList.remove('hidden');
  document.getElementById('step1').className = 'step';
  document.getElementById('step2').className = 'step';
  document.getElementById('step3').className = 'step';
}

function simulateProcessing(callback) {
  const step1 = document.getElementById('step1');
  const step2 = document.getElementById('step2');
  const step3 = document.getElementById('step3');

  setTimeout(() => { step1.className = 'step active'; }, 200);
  setTimeout(() => { step1.className = 'step done'; step2.className = 'step active'; }, 1100);
  setTimeout(() => { step2.className = 'step done'; step3.className = 'step active'; }, 2100);
  setTimeout(() => {
    step3.className = 'step done';
    processingOverlay.classList.add('hidden');
    callback();
  }, 3000);
}

// ---- Render Results ----
function renderResults(mode, role, level) {
  const data   = SALARY_DATA[role] || SALARY_DATA.default;
  const salary = data.levels[level];

  // Scroll to results
  uploadSection.classList.add('hidden');
  resultsSection.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Badge & sub
  resultsBadge.textContent = mode === 'candidate' ? 'Candidate Report' : 'Company Benchmark';
  resultsSub.textContent = mode === 'candidate'
    ? 'Based on 10,000+ data points from recent sales hires across Europe.'
    : 'Based on live hiring data from 500+ companies across DACH and Western Europe.';

  // Role tags
  roleTag.textContent = data.label;
  seniorityTag.textContent = levelLabel(level);

  // Salary numbers
  minSalary.textContent = fmt(salary.min);
  medSalary.textContent = fmt(salary.med);
  maxSalary.textContent = fmt(salary.max);
  oteRange.textContent  = fmt(salary.oteMin) + ' – ' + fmt(salary.oteMax);
  variableComp.textContent = salary.variable;
  marketPercentile.textContent = salary.percentile;

  // Animate band
  const pct = medianPercent(salary);
  setTimeout(() => {
    bandFill.style.width   = '100%';
    bandMarker.style.left  = pct + '%';
  }, 100);

  // Insights
  let insights = CANDIDATE_INSIGHTS[role] || CANDIDATE_INSIGHTS.default;
  if (mode === 'company') insights = COMPANY_INSIGHTS.competitive;

  insightsGrid.innerHTML = insights.map(ins => `
    <div class="insight-card">
      <div class="insight-icon ${ins.color}">${ins.icon}</div>
      <div class="insight-title">${ins.title}</div>
      <div class="insight-value">${ins.value}</div>
      <div class="insight-detail">${ins.detail}</div>
    </div>
  `).join('');

  // Company-only competitiveness bars
  if (mode === 'company') {
    competitivenessCard.classList.remove('hidden');
    setTimeout(() => {
      animateBar('compBar1', 'compVal1', 72, '%');
      animateBar('compBar2', 'compVal2', 85, '%');
      animateBar('compBar3', 'compVal3', 78, '%');
    }, 400);
  } else {
    competitivenessCard.classList.add('hidden');
  }

  // CTA
  if (mode === 'candidate') {
    ctaHeadline.textContent = 'Ready to land a better offer?';
    ctaBody.textContent = 'hyrise helps top sales talent negotiate with confidence and connect with the right companies. Let our team do the work for you.';
  } else {
    ctaHeadline.textContent = 'Build a comp package that wins talent.';
    ctaBody.textContent = 'hyrise works with 500+ companies to design competitive offers that attract top performers. Get a free consultation with our team.';
  }
}

function levelLabel(level) {
  return { junior: 'Junior', mid: 'Mid-Level', senior: 'Senior' }[level] || 'Mid-Level';
}

function medianPercent(salary) {
  const range = salary.max - salary.min;
  const pos   = salary.med - salary.min;
  return Math.round((pos / range) * 100);
}

function animateBar(barId, valId, target, suffix) {
  const bar = document.getElementById(barId);
  const val = document.getElementById(valId);
  bar.style.width = target + '%';
  val.textContent = target + suffix;
}

// ---- Reset ----
resetBtn.addEventListener('click', () => {
  resultsSection.classList.add('hidden');
  uploadSection.classList.remove('hidden');
  competitivenessCard.classList.add('hidden');
  bandFill.style.width  = '0%';
  bandMarker.style.left = '0%';

  // Reset file inputs
  candidateFile.value = '';
  companyFile.value   = '';
  candidateFileName.classList.add('hidden');
  companyFileName.classList.add('hidden');
  candidateDropZone.classList.remove('has-file');
  companyDropZone.classList.remove('has-file');
  linkedinUrl.value   = '';
  candidateRole.value = '';
  companyRole.value   = '';

  window.scrollTo({ top: 0, behavior: 'smooth' });
});
