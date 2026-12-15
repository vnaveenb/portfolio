const { dateLabel } = require('./career');
const icon = require('./icons');
const figure = require('./figures');
const routerStudy = require('./router-study');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

// Change asset URLs when their contents change so returning visitors get matching CSS and JS.
const asset = Object.fromEntries(['favicon.svg', 'css/site.css', 'js/boot.js', 'js/main.js', 'js/study.js'].map(file => {
    const hash = createHash('sha256').update(readFileSync(join(__dirname, '../public', file))).digest('hex');
    return [file, `/${file}?v=${hash.slice(0, 12)}`];
}));
const { site: SITE, metadata } = require('./search');

function esc(value) {
    return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function header(route) {
    const links = [['/', 'Home'], ['/projects', 'Projects'], ['/#experience', 'Experience'], ['/about', 'About']];
    return `<header class="masthead">
        <div class="wrap navigation">
            <a href="/" class="brand" aria-label="Naveen Busiraju home">
                <svg viewBox="0 0 66 36" aria-hidden="true">
                    <path fill="currentColor" fill-rule="evenodd" d="M0 34V2h8l13 18V2h8v32h-8L8 16v18zm32 0V2h14c11 0 14 12 6 15 10 3 7 17-5 17zm8-25v5h5c5 0 5-5 0-5zm0 12v6h6c5 0 5-6 0-6z"/>
                    <circle cx="62" cy="30.5" r="3.8" fill="var(--accent)"/>
                </svg>
            </a>
            <nav id="nav" aria-label="Main">
                ${links.map(([url, text]) => `<a href="${url}"${url === route ? ' aria-current="page"' : ''}>${text}</a>`).join('')}
            </nav>
            <div class="nav-tools">
                <button class="icon-button theme" aria-label="Toggle dark theme" aria-pressed="false" title="Toggle dark theme" hidden>${icon('moon')}${icon('sun')}</button>
                <a class="button talk" href="#contact">Get in touch ${icon('upRight')}</a>
                <button class="icon-button menu-toggle" aria-label="Menu" aria-expanded="false" aria-controls="nav">${icon('menu')}${icon('close')}</button>
            </div>
        </div>
    </header>`;
}

function socials({social}) {
    return `<div class="socials">
        <a class="icon-button" href="${esc(social.github)}" aria-label="GitHub" title="GitHub">${icon('github')}</a>
        <a class="icon-button" href="${esc(social.linkedin)}" aria-label="LinkedIn" title="LinkedIn">${icon('linkedin')}</a>
    </div>`;
}

function download(state) {
    const edition = state.next ? 'upcoming' : 'current';
    return `<a class="button" href="/resume.pdf?v=${edition}" download="Venkata-Naveen-Busiraju.pdf">Résumé ${icon('download')}</a>`;
}

function artwork() {
    return `<figure class="study" aria-label="Interactive line studies">
        <div class="drawing">
            <span class="cross tl"></span><span class="cross tr"></span><span class="cross bl"></span><span class="cross br"></span>
            <noscript><img class="poster" src="/loop.webp" width="1240" height="1040" alt="An interwoven loop drawn in fine lines with three orange satellites"></noscript>
            <canvas width="620" height="520" aria-hidden="true" hidden></canvas>
        </div>
        <figcaption hidden>
            <button class="icon-button" data-step="-1" aria-label="Previous illustration">${icon('prev')}</button>
            <span class="caption mono" aria-live="polite"><span>Fig. 01</span> Neural loop</span>
            <button class="icon-button" data-step="1" aria-label="Next illustration">${icon('next')}</button>
            <button class="icon-button playback" aria-label="Pause animation">${icon('pause')}${icon('play')}</button>
        </figcaption>
    </figure>`;
}

function hero(data, state) {
    const {personal} = data;
    const {current, next, headline} = state;
    const proof = state.roles.find(role => role.highlight);
    const [first,last] = personal.shortName.split(' ');
    return `<section class="hero" aria-labelledby="name">
        <div class="introduction">
            <p class="eyebrow mono">${icon('star')}${esc(headline)}</p>
            <h1 id="name">${esc(first)} <br>${esc(last)}<span>.</span></h1>
            <p class="intro">${esc(personal.intro)} ${proof ? `<a href="#${proof.id}">${esc(proof.highlight)}</a>` : ''}</p>
            <div class="actions">
                <a class="button primary" href="#projects">View projects ${icon('down')}</a>
                ${download(state)}
                ${socials(data)}
            </div>
        </div>
        ${artwork()}
        <div class="status">
            <div class="location">${icon('globe')} ${esc(personal.location)} <span class="time mono">IST</span></div>
            <div class="role"><i></i><span>${esc(current.title)} at <b>${esc(current.company)}</b></span></div>
            ${next ? `<div class="next-role">${icon('next')}<span>Joining <b>${esc(next.company)}</b> as ${esc(next.title)} <span class="date">${dateLabel(next.start)}</span></span></div>` : ''}
        </div>
    </section>`;
}

function tags(project) {
    return `<ul class="tags">${project.tags.map(tag => `<li>${esc(tag)}</li>`).join('')}</ul>`;
}

function projectLinks(project, github) {
    const {id, title, liveUrl, hasSource} = project;
    const demo = liveUrl ? `<a class="demo" href="${esc(liveUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Live demo of ${esc(title)} (opens in a new tab)">Live demo ${icon('upRight')}</a>` : '';
    const source = hasSource !== false ? `<a href="${esc(github)}/${esc(id)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub source for ${esc(title)} (opens in a new tab)">${icon('github')} GitHub</a>` : '';
    return `<div class="project-links">${demo}${source}</div>`;
}

function projects(data) {
    const featured = data.projects.filter(p => p.featured);
    return `<section id="projects" class="block">
        <div class="section-top">
            <h2>Selected projects<span>.</span></h2>
            <a href="/projects" class="more">View all ${data.projects.length} projects ${icon('upRight')}</a>
        </div>
        <div class="project-grid">${featured.map(project => `<article id="${project.id}" class="project-card">
            <div class="project-art">${figure(project.id)}</div>
            <div class="project-overview">
                <p class="mono">${esc(project.title)}</p>
                <h3><a href="/projects#${project.id}">${esc(project.question)} ${icon('next')}</a></h3>
                <p>${esc(project.summary)}</p>
            </div>
            ${projectLinks(project, data.social.github)}
        </article>`).join('')}</div>
    </section>`;
}

function projectNotes(project) {
    return `<div class="notes">
        <p>${esc(project.detail)}</p>
        <p>${esc(project.decision)}</p>
        ${tags(project)}
        <a class="permalink" href="#${project.id}" aria-label="Direct link to ${esc(project.title)}">${icon('link')} Project link</a>
    </div>`;
}

function spotlight(project, github) {
    return `<article id="${project.id}" class="spotlight">
        <div>
            <p class="mono project-label">${esc(project.title)}</p>
            <h2>${esc(project.question)}</h2>
            <p class="lead">${esc(project.summary)}</p>
            ${projectLinks(project, github)}
            <details><summary>How it works ${icon('plus')}</summary>${projectNotes(project)}</details>
        </div>
        ${routerStudy()}
    </article>`;
}

function projectEntry(project, github) {
    return `<article id="${project.id}" class="project-entry">
        <details>
            <summary><h3>
                <span class="mono project-label">${esc(project.title)}</span>
                <span>${esc(project.question)}</span>
                ${icon('plus')}
            </h3></summary>
            <p class="lead">${esc(project.summary)}</p>
            ${projectNotes(project)}
        </details>
        ${projectLinks(project, github)}
    </article>`;
}

function projectIndex(data) {
    const {projects, social} = data;
    const router = projects.find(p => p.id === 'llm-model-fallback-router');
    const groups = Map.groupBy(projects.filter(p => p !== router), p => p.category);
    const demos = projects.filter(p => p.liveUrl).length;
    return `<div class="collection">
        <div>
            <p class="eyebrow mono">${icon('star')} ${esc(data.personal.shortName)}</p>
            <h1>Projects<span>.</span></h1>
        </div>
        <div class="collection-info">
            <p class="mono">${projects.length} projects <span> / </span> ${demos} live demos</p>
            <div class="project-index" role="navigation" aria-label="Browse by topic">
                ${Array.from(groups.keys(), category => `<a href="#${categoryId(category)}">${esc(category)} ${icon('down')}</a>`).join('')}
            </div>
        </div>
    </div>
    ${spotlight(router, social.github)}
    ${Array.from(groups, ([category, entries]) => `<section class="project-group" id="${categoryId(category)}">
        <h2>${esc(category)}<span>.</span></h2>
        <div>${entries.map(p => projectEntry(p, social.github)).join('')}</div>
    </section>`).join('')}`;
}

function categoryId(category) {
    return category.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

function experience(data, state) {
    const {roles} = state;
    return `<section id="experience" class="block">
        <div class="section-top"><h2>Experience<span>.</span></h2>${download(state)}</div>
        <div class="timeline">
        ${roles.map(role => {
            const {title,company,location,previousRole,points,upcoming,current} = role;
            const dates = upcoming ? `Starts ${dateLabel(role.start)}` :
                `${dateLabel(role.start)} – ${role.end ? dateLabel(role.end) : 'Present'}`;
            const info = `<span class="when mono">${dates}</span>
                <span class="who"><strong>${esc(company)}</strong>${upcoming || current ? `<small>${upcoming ? 'Upcoming' : 'Current'}</small>` : ''}</span>
                <span class="position">${esc(title)}<span>${esc(location)}</span></span>`;
            if (!points.length) return `<div class="job static">${info}</div>`;
            return `<details${role.id ? ` id="${role.id}"` : ''}${previousRole ? ' open' : ''}>
                <summary class="job">${info}${icon('plus')}</summary>
                <div class="job-copy">
                    ${previousRole ? `<p class="prior"><b>${esc(previousRole.title)}</b> · ${esc(previousRole.location)} · ${dateLabel(previousRole.start)} – ${dateLabel(previousRole.end)}</p>` : ''}
                    <ul>${points.map(point => `<li>${esc(point)}</li>`).join('')}</ul>
                    ${previousRole ? `<div class="metrics">${data.outcomes.map(outcome => `<p><b>${esc(outcome.value)}</b>${esc(outcome.label)}</p>`).join('')}</div>` : ''}
                </div>
            </details>`;
        }).join('')}
        </div>
    </section>`;
}

function aboutPage(data, state) {
    const {personal, education, certifications, skills} = data;
    return `<section class="bio">
        <div>
            <p class="eyebrow mono">${icon('star')} About me</p>
            <h1>${esc(personal.name)}<span>.</span></h1>
            <p class="position-line">${esc(state.current.title)} at <b>${esc(state.current.company)}</b>${state.next ? ` · Joining <b>${esc(state.next.company)}</b> as ${esc(state.next.title)} on ${dateLabel(state.next.start)}` : ''}</p>
            ${data.about.map(text => `<p>${esc(text)}</p>`).join('')}
            <div class="actions">${download(state)} ${socials(data)}</div>
        </div>
        <img src="/naveen-busiraju.jpg" width="995" height="995" alt="Portrait of ${esc(personal.name)}">
    </section>
    <section class="block qualifications">
        <h2>Toolkit<span>.</span></h2>
        <div>${skills.map(category => `<div><h3>${esc(category.name)}</h3><p>${esc(category.items.join(' · '))}</p></div>`).join('')}</div>
    </section>
    <section class="block qualifications">
        <h2>Education<span>.</span></h2>
        <div>${education.map(record => `<div><h3>${esc(record.degree)}</h3><p>${esc(record.institution)} · ${record.dates}</p></div>`).join('')}</div>
    </section>
    <section class="block qualifications">
        <h2>Certifications<span>.</span></h2>
        <div>${certifications.map(record => `<div><h3>${record.url ? `<a href="${esc(record.url)}">${esc(record.name)} ${icon('upRight')}</a>` : esc(record.name)}</h3><p>${record.year}${record.id ? ` · ID ${esc(record.id)}` : ''}</p></div>`).join('')}</div>
    </section>
    ${experience(data, state)}`;
}

function footer(data) {
    return `<footer id="contact">
        <div class="wrap">
            <div class="contact-content">
                <p class="mono eyebrow">${icon('star')} Contact</p>
                <h2>Get in touch<span>.</span></h2>
                <div class="email">
                    <a href="mailto:${esc(data.personal.email)}">${esc(data.personal.email)} ${icon('upRight')}</a>
                    <button class="icon-button" aria-label="Copy email address" title="Copy email address" hidden>${icon('copy')}${icon('check')}</button>
                    <span role="status"></span>
                </div>
            </div>
            <div class="bottom">${socials(data)}<span>© ${new Date().getFullYear()} ${esc(data.personal.shortName)}</span>
                <a href="#top">Back to top ${icon('up')}</a>
            </div>
        </div>
    </footer>`;
}

function render(data, state, route = '/') {
    const {personal} = data;
    const {title, description, canonical, jsonLD} = metadata(data, state, route);
    const content = route === '/about' ? aboutPage(data, state)
        : route === '/projects' ? projectIndex(data) : hero(data,state) + projects(data) + experience(data,state);
    return `<!doctype html>
<html lang="en" id="top">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <meta name="author" content="${esc(personal.name)}">
    <meta name="robots" content="index,follow,max-image-preview:large">
    <meta property="og:site_name" content="${esc(personal.shortName)}">
    <meta property="og:type" content="${route === '/about' ? 'profile' : 'website'}">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:image" content="${SITE}/naveen-busiraju.jpg">
    <meta name="twitter:card" content="summary">
    <link rel="canonical" href="${canonical}">
    <link rel="icon" type="image/svg+xml" href="${asset['favicon.svg']}">
    <link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
    <script src="${asset['js/boot.js']}"></script>
    <link rel="stylesheet" href="${asset['css/site.css']}">
    <script type="application/ld+json">${jsonLD}</script>
    <script src="${asset['js/main.js']}" defer></script>
    ${route !== '/' ? '' : `<script src="${asset['js/study.js']}" defer></script>`}
</head>
<body>
    <a href="#main" class="skip">Skip to content</a>
    ${header(route)}
    <main id="main" class="wrap">
        ${content}
    </main>
    ${footer(data)}
</body>
</html>`;
}

module.exports = render;
