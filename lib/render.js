/* Renders the site to HTML strings, once, at boot.
 *
 * profile.json is the single source of truth.
 * Full server-side pre-rendering for instantaneous initial load, perfect SEO,
 * and graceful fallback even if JavaScript is disabled.
 */

const SITE = 'https://naveenb.dev';

function esc(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/* Safe to drop inside <script type="application/json">. */
function jsonBlock(value) {
    return JSON.stringify(value)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
}

function clientProfile(data) {
    const { phone, ...personal } = data.personal;
    return { ...data, personal };
}

function hostLabel(url) {
    try { return new URL(url).hostname.replace(/^www\./, ''); }
    catch { return 'Live System'; }
}

function repoLabel(url) {
    try { return new URL(url).pathname.replace(/^\/|\/$/g, ''); }
    catch { return 'Repository'; }
}

const ICON = {
    arrow: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M5.22 14.78a.75.75 0 001.06 0l7.22-7.22v5.69a.75.75 0 001.5 0v-7.5a.75.75 0 00-.75-.75h-7.5a.75.75 0 000 1.5h5.69l-7.22 7.22a.75.75 0 000 1.06z" clip-rule="evenodd" /></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0112 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 110-4.125 2.062 2.062 0 010 4.125zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
    mail: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M3 4a2 2 0 00-2 2v1.161l8.441 4.221a1.25 1.25 0 001.118 0L19 7.162V6a2 2 0 00-2-2H3z" /><path d="M19 8.839l-7.77 3.885a2.75 2.75 0 01-2.46 0L1 8.839V14a2 2 0 002 2h14a2 2 0 002-2V8.839z" /></svg>',
    copy: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M7 3.5A1.5 1.5 0 018.5 2h3.879a1.5 1.5 0 011.06.44l3.122 3.12a1.5 1.5 0 01.439 1.061V16.5A1.5 1.5 0 0115.5 18h-7A1.5 1.5 0 017 16.5v-13z" /><path d="M5 6.5A1.5 1.5 0 016.5 5h.75a.75.75 0 010 1.5h-.75a.5.5 0 00-.5.5v11a.5.5 0 00.5.5h7a.5.5 0 00.5-.5v-.75a.75.75 0 011.5 0v.75A1.5 1.5 0 0114 19.5h-7A1.5 1.5 0 014 18v-11.5z" /></svg>',
    close: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" /></svg>',
};

function head(data, { title, description, canonical, ldJson }) {
    return `<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="author" content="${esc(data.personal.name)}">
<meta name="theme-color" content="#0e1116">
<meta name="color-scheme" content="dark">
<link rel="canonical" href="${esc(canonical)}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta property="og:type" content="profile">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${SITE}/naveen-busiraju.jpg">
<meta property="profile:first_name" content="Naveen">
<meta property="profile:last_name" content="Busiraju">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:site" content="@naveenbusiraju1">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE}/naveen-busiraju.jpg">
<script type="application/ld+json">${jsonBlock(ldJson)}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&display=swap">
<link rel="stylesheet" href="/css/site.css">
<script src="/js/boot.js"></script>`;
}

function personLd(data) {
    return {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: data.personal.name,
        alternateName: data.personal.shortName,
        url: SITE,
        image: `${SITE}/naveen-busiraju.jpg`,
        jobTitle: data.personal.title,
        worksFor: { '@type': 'Organization', name: data.personal.company },
        alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of East London' },
        homeLocation: [
            { '@type': 'Place', name: 'London, United Kingdom' },
            { '@type': 'Place', name: 'Chennai, India' },
        ],
        knowsAbout: [
            'Generative AI', 'Large Language Models', 'Retrieval-Augmented Generation',
            'LangChain', 'LangGraph', 'Multi-agent systems', 'Cloud Architecture',
        ],
        sameAs: [data.social.linkedin, data.social.github, data.social.twitter],
    };
}

/* Category classification helper */
function getProjectCategory(project) {
    const id = project.id;
    if (id === 'agentic-app-builder' || id === 'agent-tool-calls-retries') return 'orchestration';
    if (id === 'llm-model-fallback-router' || id === 'async-llm-inference-queue' || id === 'token-cost-budget-dashboard') return 'infrastructure';
    return 'delivery';
}

/* Dataflow telemetry representations for each system */
function renderSystemDataflow(project) {
    switch (project.id) {
        case 'agentic-app-builder':
            return `<div class="sys-dataflow">
  <span class="dataflow-node">User Prompt</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-group">LangGraph: [Planner ⇄ Developer ⇄ Tester ⇄ Reviewer]</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-result">Sandboxed Subprocess (Port 8009)</span>
</div>`;

        case 'llm-model-fallback-router':
            return `<div class="sys-dataflow">
  <span class="dataflow-node">Inbound Request</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-group">Circuit Breaker (Latency SLA Guard)</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-result">Primary ⚡ Fallback Model (200 OK)</span>
</div>`;

        case 'async-llm-inference-queue':
            return `<div class="sys-dataflow">
  <span class="dataflow-node">Producers</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-group">Redis Priority Queue [P1 | P2 | Backpressure]</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-result">Workers / DLQ Inspection</span>
</div>`;

        case 'token-cost-budget-dashboard':
            return `<div class="sys-dataflow">
  <span class="dataflow-node">Model Token Stream</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-group">Pricing &amp; Attribution Matrix</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-result">Budget Guard (Strict Limit Refusal)</span>
</div>`;

        case 'rag-eval-suite':
            return `<div class="sys-dataflow">
  <span class="dataflow-node">Query + Document Context</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-group">ChromaDB Retrieval</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-result">RAGAS: Faithfulness, Relevancy, Precision, Recall</span>
</div>`;

        case 'agent-tool-calls-retries':
            return `<div class="sys-dataflow">
  <span class="dataflow-node">Prompt</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-group">ReAct Think ⇄ Tool Call (Exponential Backoff)</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-result">Structured JSON Step Trace</span>
</div>`;

        case 'carbon-calculator':
            return `<div class="sys-dataflow">
  <span class="dataflow-node">Vendor Specs</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-group">Country Grid Emission Factor Model</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-result">Lifecycle Comparison Dashboard</span>
</div>`;

        case 'genai-roadmap':
            return `<div class="sys-dataflow">
  <span class="dataflow-node">Curriculum</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-group">Foundations → Embeddings → RAG → Agents → Evals</span>
  <span class="dataflow-sep">→</span>
  <span class="dataflow-result">Mobile Progress Tracking</span>
</div>`;

        default:
            return '';
    }
}

/* Technical System Row */
function renderSystemItem(project) {
    const category = getProjectCategory(project);

    const statusPill = project.liveUrl
        ? `<a class="status-indicator is-live" href="${esc(project.liveUrl)}" target="_blank" rel="noopener noreferrer">
             <span class="status-dot"></span>
             <span>Operational (Live)</span>
           </a>`
        : `<span class="status-indicator is-bench">
             <span class="status-dot"></span>
             <span>Benchmark Suite</span>
           </span>`;

    const liveLink = project.liveUrl
        ? `<a class="sys-action is-primary" href="${esc(project.liveUrl)}" target="_blank" rel="noopener noreferrer">
             <span>Live System</span>
             ${ICON.arrow}
           </a>`
        : '';

    const repoLink = project.githubUrl
        ? `<a class="sys-action" href="${esc(project.githubUrl)}" target="_blank" rel="noopener noreferrer">
             ${ICON.github}
             <span>Repository</span>
           </a>`
        : '';

    return `<article class="sys-entry" data-category="${category}" id="${esc(project.id)}">
  <div class="sys-entry__meta">
    <div class="sys-entry__tags-group">
      <span class="sys-entry__kicker">${esc(project.kicker)}</span>
    </div>
    ${statusPill}
  </div>

  <div class="sys-entry__main">
    <h3 class="sys-entry__title">${esc(project.title)}</h3>
    <p class="sys-entry__desc">${esc(project.description)}</p>
    ${renderSystemDataflow(project)}
  </div>

  <div class="sys-entry__foot">
    <div class="sys-entry__stack">
      ${project.tags.map(t => `<span class="stack-token">${esc(t)}</span>`).join('')}
    </div>
    <div class="sys-entry__links">
      ${liveLink}
      ${repoLink}
    </div>
  </div>
</article>`;
}

/* Telemetry Verification Matrix (Outcomes) */
function renderVerificationMatrix(data) {
    return `<section class="telemetry-section" id="outcomes">
  <div class="wrap">
    <div class="section-label">Enterprise Validation</div>
    <h2 class="section-heading">Systems Performance Under Load</h2>
    <p class="section-intro">Audited outcomes delivered across enterprise production workflows: reducing human verification bottlenecks, accelerating invoice pipelines, and enforcing OCR extraction fidelity.</p>

    <div class="telemetry-grid">
      ${data.outcomes.map(o => `
      <div class="telemetry-block">
        <div class="telemetry-value">${esc(o.value)}</div>
        <div class="telemetry-label">${esc(o.label)}</div>
        <p class="telemetry-note">${esc(o.note)}</p>
      </div>`).join('')}
    </div>
  </div>
</section>`;
}

/* Professional Record, Matrix & Credentials (Placed at Top) */
function renderProfessionalRecord(data) {
    const p = data.personal;
    const roles = data.experience.map(job => `
    <div class="record-item">
      <div class="record-item__period">
        <span>${esc(job.startDate)} – ${esc(job.endDate)}</span>
        ${job.isCurrent ? '<span class="current-tag">Current Role</span>' : ''}
      </div>
      <div class="record-item__body">
        <h4 class="record-item__title">${esc(job.title)}</h4>
        <div class="record-item__org">${esc(job.company)} · ${esc(job.location)}</div>
        <ul class="record-item__list">
          ${job.points.map(pt => `<li>${esc(pt)}</li>`).join('')}
        </ul>
      </div>
    </div>`).join('');

    const skillsGroup = data.skills.map(group => `
    <div class="matrix-group">
      <div class="matrix-group__name">${esc(group.name)}</div>
      <div class="matrix-group__items">
        ${group.items.map(i => `<span class="matrix-item">${esc(i)}</span>`).join('')}
      </div>
    </div>`).join('');

    const certs = data.certifications.map(c => `
    <div class="credential-item">
      <div class="credential-title">
        ${c.credentialUrl 
          ? `<a href="${esc(c.credentialUrl)}" target="_blank" rel="noopener noreferrer">${esc(c.name)} ${ICON.arrow}</a>` 
          : esc(c.name)}
      </div>
      <div class="credential-meta">${esc(c.issuer)} · ${esc(c.issueDate)}${c.expiryDate ? ` (Valid through ${esc(c.expiryDate)})` : ''}</div>
      ${c.credentialId ? `<div class="credential-id">Credential ID: <code>${esc(c.credentialId)}</code></div>` : ''}
    </div>`).join('');

    const education = data.education.map(e => `
    <div class="edu-item">
      <div class="edu-degree">${esc(e.degree)}</div>
      <div class="edu-meta">${esc(e.institution)} (${esc(e.startDate)} – ${esc(e.endDate)})</div>
    </div>`).join('');

    return `<section class="record-section" id="record">
  <div class="wrap">
    <div class="section-label">Professional Record</div>
    <h1 class="record-main-title">Production Delivery &amp; Architecture</h1>

    <div class="thesis-lead">
      <div class="thesis-byline">${esc(p.name)} · ${esc(p.title)} at ${esc(p.company)}</div>
      <h2 class="thesis-title">I build the unphotogenic half of enterprise AI.</h2>
      <p class="thesis-body">
        Long-context retrieval over messy enterprise files that were never meant to be parsed. Fault-tolerant multi-agent state machines with strict schema enforcement. And the circuit breakers, priority queues, and token meters that keep generative systems standing when production traffic arrives.
      </p>
      
      <div class="thesis-actions">
        <a class="btn-action is-primary" href="#systems">
          <span>Inspect Shipped Systems</span>
          ${ICON.arrow}
        </a>
        <a class="btn-action" href="#contact">
          ${ICON.mail}
          <span>Direct Transmission</span>
        </a>
        <button type="button" class="btn-action" data-copy-resume>
          ${ICON.copy}
          <span data-copy-label>Copy Plaintext Résumé</span>
        </button>
      </div>
    </div>

    <div class="record-layout">
      <!-- Left Column: Work History -->
      <div class="record-history">
        <div class="subheading">Work History &amp; Enterprise Delivery</div>
        <div class="record-timeline">
          ${roles}
        </div>
      </div>

      <!-- Right Column: Engineering Matrix & Credentials -->
      <div class="record-matrix">
        <div class="profile-summary">
          <img class="profile-photo" src="/naveen-busiraju.jpg" alt="${esc(data.personal.shortName)}" width="80" height="80" loading="lazy" decoding="async">
          <div>
            <h3 class="profile-name">${esc(data.personal.name)}</h3>
            <p class="profile-role">${esc(data.personal.title)} at ${esc(data.personal.company)}</p>
            <p class="profile-location">${esc(data.personal.location)}</p>
          </div>
        </div>

        <div class="profile-statement">
          ${esc(data.about.profile)}
        </div>

        <div class="matrix-container">
          <div class="subheading">Technical Matrix</div>
          ${skillsGroup}
        </div>

        <div class="credentials-container">
          <div class="subheading">Verified Cloud Credentials</div>
          ${certs}
        </div>

        <div class="edu-container">
          <div class="subheading">Academic Degrees</div>
          ${education}
        </div>
      </div>
    </div>
  </div>
</section>`;
}

/* Contact & Dossier Section */
function renderContact(data) {
    const p = data.personal;
    return `<section class="transmission-section" id="contact">
  <div class="wrap">
    <div class="transmission-panel">
      <div class="section-label">Direct Transmission</div>
      <h2 class="section-heading">Initiate an Engineering Inquiry</h2>
      <p class="transmission-desc">
        ${esc(p.availability)}. If your enterprise requires production RAG pipelines, resilient multi-agent state machines, or resilient LLM proxy infrastructure, send a direct transmission.
      </p>

      <div class="transmission-actions">
        <a class="btn-action is-primary" href="mailto:${esc(p.email)}?subject=Gen%20AI%20Engineering%20Inquiry">
          ${ICON.mail}
          <span>${esc(p.email)}</span>
        </a>
        <a class="btn-action" href="${esc(data.social.linkedin)}" target="_blank" rel="noopener noreferrer">
          ${ICON.linkedin}
          <span>LinkedIn</span>
        </a>
        <a class="btn-action" href="${esc(data.social.github)}" target="_blank" rel="noopener noreferrer">
          ${ICON.github}
          <span>GitHub</span>
        </a>
        <button type="button" class="btn-action" data-open-resume>
          ${ICON.copy}
          <span>Technical Dossier (Résumé)</span>
        </button>
      </div>
    </div>
  </div>
</section>`;
}

/* Plaintext / Markdown Technical Dossier Modal */
function renderResumeModal(data) {
    const p = data.personal;
    return `<div class="modal" id="resume-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="modal-title">
  <div class="modal__overlay" data-close-modal></div>
  <div class="modal__window">
    <header class="modal__header">
      <div>
        <h3 class="modal__title" id="modal-title">${esc(p.name)} — Engineering Dossier</h3>
        <p class="modal__subtitle">${esc(p.title)} · ${esc(p.company)} · ${esc(p.location)}</p>
      </div>
      <div class="modal__controls">
        <button type="button" class="btn-control" data-copy-resume>
          ${ICON.copy}
          <span data-copy-label>Copy Markdown</span>
        </button>
        <button type="button" class="btn-control" onclick="window.print()">
          <span>Print / PDF</span>
        </button>
        <button type="button" class="btn-icon" data-close-modal aria-label="Close modal">
          ${ICON.close}
        </button>
      </div>
    </header>
    <div class="modal__body print-area">
      <div class="dossier-document">
        <div class="dossier-head">
          <h2>${esc(p.name)}</h2>
          <p><strong>${esc(p.title)} — ${esc(p.company)}</strong></p>
          <p>Location: ${esc(p.location)} | Email: ${esc(p.email)}</p>
          <p>GitHub: ${esc(data.social.github)} | LinkedIn: ${esc(data.social.linkedin)}</p>
        </div>

        <hr class="dossier-divider">

        <section class="dossier-sec">
          <h3>Summary</h3>
          <p>${esc(data.about.profile)}</p>
        </section>

        <section class="dossier-sec">
          <h3>Enterprise Outcomes</h3>
          <ul>
            ${data.outcomes.map(o => `<li><strong>${esc(o.value)} ${esc(o.label)}</strong>: ${esc(o.note)}</li>`).join('')}
          </ul>
        </section>

        <section class="dossier-sec">
          <h3>Production Experience</h3>
          ${data.experience.map(exp => `
            <div class="dossier-job">
              <h4>${esc(exp.title)} — ${esc(exp.company)} (${esc(exp.startDate)} – ${esc(exp.endDate)})</h4>
              <p class="dossier-loc">${esc(exp.location)}</p>
              <ul>
                ${exp.points.map(pt => `<li>${esc(pt)}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </section>

        <section class="dossier-sec">
          <h3>Key Shipped Systems</h3>
          <ul>
            ${data.projects.map(prj => `<li><strong>${esc(prj.title)}</strong> (${esc(prj.kicker)}): ${esc(prj.description)}</li>`).join('')}
          </ul>
        </section>

        <section class="dossier-sec">
          <h3>Technical Skills</h3>
          <ul>
            ${data.skills.map(s => `<li><strong>${esc(s.name)}</strong>: ${esc(s.items.join(', '))}</li>`).join('')}
          </ul>
        </section>

        <section class="dossier-sec">
          <h3>Certifications &amp; Education</h3>
          <ul>
            ${data.certifications.map(c => `<li><strong>${esc(c.name)}</strong> — ${esc(c.issuer)} (${esc(c.issueDate)})</li>`).join('')}
            ${data.education.map(e => `<li><strong>${esc(e.degree)}</strong> — ${esc(e.institution)} (${esc(e.startDate)} – ${esc(e.endDate)})</li>`).join('')}
          </ul>
        </section>
      </div>
    </div>
  </div>
</div>`;
}

/* -------------------------------------------------------------------- home */

function renderHome(data) {
    const p = data.personal;
    const title = `${p.shortName} — ${p.title}`;
    const description = `${p.shortName} is a ${p.title} at ${p.company}. Building autonomous multi-agent systems, enterprise RAG pipelines, and high-reliability LLM infrastructure. ${data.projects.filter(x => x.liveUrl).length} systems are live.`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
${head(data, { title, description, canonical: `${SITE}/`, ldJson: personLd(data) })}
</head>
<body>
<a href="#record" class="skip">Skip to professional record</a>

<!-- Technical Console Header -->
<header class="console-nav" id="nav">
  <div class="wrap console-nav__inner">
    <div class="console-nav__status">
      <span class="status-indicator is-live">
        <span class="status-dot"></span>
        <span>Operational in London &amp; Chennai</span>
      </span>
    </div>

    <nav class="console-nav__links" aria-label="Sections">
      <a href="#record">Record</a>
      <a href="#outcomes">Validation</a>
      <a href="#systems">Systems</a>
      <a href="#contact">Contact</a>
      <button type="button" class="nav-dossier-btn" data-open-resume>Dossier</button>
    </nav>
  </div>
</header>

<main id="top">
  <!-- 1. PROFESSIONAL RECORD & ARCHITECTURAL THESIS (AT TOP) -->
  ${renderProfessionalRecord(data)}

  <!-- 2. TELEMETRY VERIFICATION MATRIX (ENTERPRISE OUTCOMES) -->
  ${renderVerificationMatrix(data)}

  <!-- 3. SHIPPED SYSTEMS ARCHITECTURE LEDGER -->
  <section class="systems-section" id="systems">
    <div class="wrap">
      <div class="systems-head">
        <div>
          <div class="section-label">Systems Architecture Ledger</div>
          <h2 class="section-heading">Eight Production Implementations</h2>
          <p class="section-intro">Every system below was designed to solve a specific production failure mode: model downtime, queue runaway, unverified tool execution, budget leakage, or unmeasured retrieval accuracy.</p>
        </div>

        <div class="domain-filter" role="tablist" aria-label="Filter systems by engineering discipline">
          <button type="button" class="filter-btn is-active" data-filter="all" role="tab" aria-selected="true">
            All Architectures (8)
          </button>
          <button type="button" class="filter-btn" data-filter="orchestration" role="tab" aria-selected="false">
            State Machines &amp; Agents (2)
          </button>
          <button type="button" class="filter-btn" data-filter="infrastructure" role="tab" aria-selected="false">
            Reliability &amp; Throughput (3)
          </button>
          <button type="button" class="filter-btn" data-filter="delivery" role="tab" aria-selected="false">
            Evaluation &amp; Delivery (3)
          </button>
        </div>
      </div>

      <div class="systems-ledger" id="systems-ledger">
        ${data.projects.map(p => renderSystemItem(p)).join('\n')}
      </div>
    </div>
  </section>

  <!-- 4. TRANSMISSION & CONTACT -->
  ${renderContact(data)}
</main>

<!-- FOOTER -->
<footer class="console-footer">
  <div class="wrap console-footer__inner">
    <div class="footer-meta">
      <span class="footer-name">${esc(p.name)}</span>
      <span class="footer-sep">/</span>
      <span>${esc(p.title)}</span>
      <span class="footer-sep">/</span>
      <span>${esc(p.location)}</span>
    </div>
    <div class="footer-nav">
      <a href="/about">Specification Document</a>
      <a href="${esc(data.social.github)}" target="_blank" rel="noopener noreferrer">GitHub</a>
      <a href="${esc(data.social.linkedin)}" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a href="#top" class="back-to-top">Return to Top ↑</a>
    </div>
    <div class="footer-copy">© <span id="year">2026</span> ${esc(p.name)}. Hosted on isolated container infrastructure. Zero tracking.</div>
  </div>
</footer>

<!-- Résumé Modal -->
${renderResumeModal(data)}

<script type="application/json" id="profile">${jsonBlock(clientProfile(data))}</script>
<script src="/js/main.js" type="module"></script>
</body>
</html>`;
}

/* ------------------------------------------------------------------- about */

function renderAbout(data) {
    const p = data.personal;
    const title = `Technical Dossier — ${p.shortName}`;
    const description = `Specification and professional record for ${p.shortName}, ${p.title} at ${p.company}.`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
${head(data, { title, description, canonical: `${SITE}/about`, ldJson: personLd(data) })}
</head>
<body class="doc-body">
<main class="wrap doc-wrap" id="main">
  <header class="doc-header">
    <h1 class="doc-title">${esc(p.name)}</h1>
    <div class="doc-meta">${esc(p.title)} at ${esc(p.company)} · ${esc(p.location)}</div>
    <div class="doc-contact">Email: ${esc(p.email)}</div>
  </header>

  <hr class="doc-hr">

  <section class="doc-section">
    <h2 class="doc-h2">Architectural Focus</h2>
    <p class="doc-p">${esc(data.about.profile)}</p>
  </section>

  <section class="doc-section">
    <h2 class="doc-h2">Verified Enterprise Impact</h2>
    <ul class="doc-list">
      ${data.outcomes.map(o => `<li><strong>${esc(o.value)} ${esc(o.label)}</strong>: ${esc(o.note)}</li>`).join('')}
    </ul>
  </section>

  <section class="doc-section">
    <h2 class="doc-h2">Production Roles</h2>
    ${data.experience.map(exp => `
      <div class="doc-job">
        <h3 class="doc-h3">${esc(exp.title)} — ${esc(exp.company)} (${esc(exp.startDate)} – ${esc(exp.endDate)})</h3>
        <p class="doc-loc">${esc(exp.location)}</p>
        <ul class="doc-list">
          ${exp.points.map(pt => `<li>${esc(pt)}</li>`).join('')}
        </ul>
      </div>
    `).join('')}
  </section>

  <section class="doc-section">
    <h2 class="doc-h2">Verified Credentials</h2>
    <ul class="doc-list">
      ${data.certifications.map(c => `<li><strong>${esc(c.name)}</strong> — ${esc(c.issuer)} (${esc(c.issueDate)})</li>`).join('')}
      ${data.education.map(e => `<li><strong>${esc(e.degree)}</strong> — ${esc(e.institution)} (${esc(e.startDate)} – ${esc(e.endDate)})</li>`).join('')}
    </ul>
  </section>

  <div class="doc-return">
    <a class="btn-action" href="/">← Return to Systems Monograph</a>
  </div>
</main>
</body>
</html>`;
}

module.exports = { renderHome, renderAbout };
