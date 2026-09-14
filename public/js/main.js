/* ==========================================================================
   naveenb.dev — Industrial Systems Monograph Client Logic
   ========================================================================== */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const PROFILE = (() => {
    try { return JSON.parse($('#profile').textContent); }
    catch { return null; }
})();

/* --------------------------------------------------------------------------
   1. Systems Domain Filtering
   -------------------------------------------------------------------------- */
function initDomainFilter() {
    const filterButtons = $$('.filter-btn');
    const systemEntries = $$('.sys-entry');
    if (!filterButtons.length || !systemEntries.length) return;

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;

            filterButtons.forEach(b => {
                b.classList.remove('is-active');
                b.setAttribute('aria-selected', 'false');
            });
            btn.classList.add('is-active');
            btn.setAttribute('aria-selected', 'true');

            systemEntries.forEach(entry => {
                const category = entry.dataset.category;
                const matches = filter === 'all' || category === filter;
                entry.classList.toggle('is-hidden', !matches);
            });
        });
    });
}

/* --------------------------------------------------------------------------
   2. Section Scroll Spy
   -------------------------------------------------------------------------- */
function initScrollSpy() {
    const links = $$('.console-nav__links a[href^="#"]');
    if (!links.length || !('IntersectionObserver' in window)) return;

    const targets = links
        .map(a => document.getElementById(a.getAttribute('href').slice(1)))
        .filter(Boolean);

    const spy = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            links.forEach(a => a.classList.remove('is-active'));
            const activeLink = links.find(a => a.getAttribute('href') === `#${entry.target.id}`);
            if (activeLink) activeLink.classList.add('is-active');
        });
    }, { rootMargin: '-20% 0px -60% 0px' });

    targets.forEach(t => spy.observe(t));
}

/* --------------------------------------------------------------------------
   3. Technical Dossier (Résumé Modal & Clipboard)
   -------------------------------------------------------------------------- */
function toMarkdown(data) {
    if (!data) return '';
    const { personal, social, about, outcomes, projects, experience, skills, education, certifications } = data;
    const out = [];

    out.push(`# ${personal.name}`);
    out.push(`**${personal.title} — ${personal.company}**`);
    out.push(`- Location: ${personal.location}`);
    out.push(`- Email: ${personal.email}`);
    out.push(`- LinkedIn: ${social.linkedin}`);
    out.push(`- GitHub: ${social.github}`);
    out.push('');

    out.push('## Architectural Focus');
    out.push(about.profile);
    out.push('');

    out.push('## Enterprise Validation Outcomes');
    outcomes.forEach(o => out.push(`- **${o.value} ${o.label}**: ${o.note}`));
    out.push('');

    out.push('## Production Experience');
    experience.forEach(job => {
        out.push(`### ${job.title} — ${job.company}`);
        out.push(`${job.location} | ${job.startDate} – ${job.endDate}`);
        job.points.forEach(point => out.push(`- ${point}`));
        out.push('');
    });

    out.push('## Shipped Systems');
    projects.forEach(p => {
        const links = [p.liveUrl && `Live: ${p.liveUrl}`, p.githubUrl && `Repo: ${p.githubUrl}`].filter(Boolean).join(' | ');
        out.push(`### ${p.title} (${p.kicker})`);
        out.push(p.description);
        if (links) out.push(`Links: ${links}`);
        out.push(`Stack: ${p.tags.join(', ')}`);
        out.push('');
    });

    out.push('## Technical Matrix');
    skills.forEach(group => out.push(`- **${group.name}**: ${group.items.join(', ')}`));
    out.push('');

    out.push('## Verified Cloud Credentials');
    certifications.forEach(c => {
        out.push(`- **${c.name}** — ${c.issuer} (${c.issueDate})${c.credentialUrl ? ` [Verify: ${c.credentialUrl}]` : ''}`);
    });
    out.push('');

    out.push('## Academic Degrees');
    education.forEach(e => out.push(`- **${e.degree}**, ${e.institution} (${e.startDate} – ${e.endDate})`));
    out.push('');

    return out.join('\n') + '\n';
}

function initResumeModal() {
    const modal = $('#resume-modal');
    if (!modal) return;

    const openBtns = $$('[data-open-resume]');
    const closeBtns = $$('[data-close-modal]');

    const openModal = () => {
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    };

    openBtns.forEach(btn => btn.addEventListener('click', openModal));
    closeBtns.forEach(btn => btn.addEventListener('click', closeModal));

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) {
            closeModal();
        }
    });
}

function initCopyResume(data) {
    if (!data) return;
    const copyBtns = $$('[data-copy-resume]');

    copyBtns.forEach(btn => {
        const label = $('[data-copy-label]', btn) || btn;
        const originalText = label.textContent;

        btn.addEventListener('click', async () => {
            let ok = false;
            try {
                const md = toMarkdown(data);
                await navigator.clipboard.writeText(md);
                ok = true;
            } catch (err) {
                const textarea = document.createElement('textarea');
                textarea.value = toMarkdown(data);
                textarea.style.position = 'fixed';
                textarea.style.opacity = '0';
                document.body.appendChild(textarea);
                textarea.select();
                try {
                    ok = document.execCommand('copy');
                } catch (e) {
                    ok = false;
                }
                document.body.removeChild(textarea);
            }

            label.textContent = ok ? 'Copied to Clipboard' : 'Copy Failed';

            setTimeout(() => {
                label.textContent = originalText;
            }, 2000);
        });
    });
}

/* --------------------------------------------------------------------------
   4. Boot Initialization
   -------------------------------------------------------------------------- */
function boot() {
    initDomainFilter();
    initScrollSpy();
    initResumeModal();
    initCopyResume(PROFILE);

    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
} else {
    boot();
}
