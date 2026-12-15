const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../index');
const profile = require('../data/profile.json');
const { career } = require('../lib/career');
const { routes, site } = require('../lib/search');
const render = require('../lib/render');
const fs = require('node:fs');
const path = require('node:path');

let server, base;
before(async () => {
    await new Promise(resolve => { server = app.listen(0, '127.0.0.1', resolve); });
    base = 'http://127.0.0.1:' + server.address().port;
});
after(() => server.close());

function structuredData(html) {
    return JSON.parse(html.split('<script type="application/ld+json">')[1].split('</script>')[0])['@graph'];
}

test('career switches at midnight in Chennai with no restart', () => {
    const before = career(profile, new Date('2026-12-22T18:29:59.999Z'));
    const after = career(profile, new Date('2026-12-22T18:30:00.000Z'));
    assert.equal(before.current.company, 'LatentView Analytics');
    assert.equal(before.next.company, 'U.S. Bank');
    assert.equal(after.current.company, 'U.S. Bank');
    assert.equal(after.next, undefined);
    assert.equal(after.headline, 'Lead Gen AI Engineer');
    for (const state of [before,after]) {
        assert.equal(state.roles.filter(r => r.current).length, 1);
        for (const route of routes) {
            const html = render(profile, state, route);
            const entities = structuredData(html);
            const person = entities.find(x => x['@type'] === 'Person') || entities.find(x => x.mainEntity).mainEntity;
            assert.equal(person.worksFor.name, state.current.company);
            assert.equal(person.jobTitle, state.current.title);
            assert.equal(person.name, profile.personal.name);
            if (route !== '/projects') {
                assert.match(html, /22 Dec 2026/);
                assert.match(html, /23 Dec 2026/);
                assert.equal(html.includes('Upcoming'), state === before);
                const edition = state === before ? 'upcoming' : 'current';
                assert.ok(html.includes(`href="/resume.pdf?v=${edition}"`));
            }
        }
    }
});

test('canonical pages have distinct metadata, server-rendered text and sitemap entries', async () => {
    const sitemap = await (await fetch(base + '/sitemap.xml')).text();
    const robots = await (await fetch(base + '/robots.txt')).text();
    assert.ok(robots.includes('Sitemap: ' + site + '/sitemap.xml'));
    const titles = new Set(), descriptions = new Set();
    for (const route of routes) {
        const response = await fetch(base + route);
        assert.equal(response.status, 200);
        const html = await response.text();
        assert.ok(sitemap.includes(`<loc>${site}${route}</loc>`));
        assert.ok(html.includes(`rel="canonical" href="${site}${route}"`));
        assert.doesNotMatch(html, /noindex|undefined/);
        assert.equal(html.match(/<h1\b/g).length, 1);
        titles.add(html.match(/<title>(.+?)<\/title>/)[1]);
        descriptions.add(html.match(/name="description" content="([^"]+)"/)[1]);
        const graph = structuredData(html);
        const page = graph.find(node => node.mainEntity);
        assert.ok(graph.some(node => node['@type'] === 'WebSite'));
        if (route === '/about') {
            assert.equal(page['@type'], 'ProfilePage');
            assert.equal(page.mainEntity.hasCredential.length, 2);
            assert.match(html, /University of East London/);
        }
        if (route === '/projects') {
            assert.equal(page.mainEntity.itemListElement.length, profile.projects.length);
            for (const p of profile.projects) assert.ok(html.includes(`id="${p.id}"`));
        }
    }
    assert.equal(titles.size, routes.length);
    assert.equal(descriptions.size, routes.length);
});

test('only the active public PDF is downloadable and missing pages return 404', async () => {
    for (const url of ['/missing','/data/profile.json','/data/resume-current.pdf']) {
        assert.equal((await fetch(base + url)).status, 404);
    }
    const response = await fetch(base + '/resume.pdf');
    assert.equal(response.headers.get('content-type'), 'application/pdf');
    assert.match(response.headers.get('content-disposition'), /attachment/);
    const edition = career(profile).next ? 'upcoming' : 'current';
    const file = path.join(__dirname, '..', 'data', 'resume-' + edition + '.pdf');
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), fs.readFileSync(file));
    const alternate = edition === 'upcoming' ? 'current' : 'upcoming';
    const requested = await fetch(base + '/resume.pdf?v=' + alternate);
    assert.deepEqual(Buffer.from(await requested.arrayBuffer()), fs.readFileSync(file));
});

test('homepage and archive link to the correct project demos, sources and notes', async () => {
    const home = await (await fetch(base + '/')).text();
    const archive = await (await fetch(base + '/projects')).text();
    const items = structuredData(archive).find(node => node['@type'] === 'CollectionPage').mainEntity.itemListElement;
    const urls = new Set();
    for (const [i, project] of profile.projects.entries()) {
        const section = archive.split(`<article id="${project.id}"`)[1].split('</article>')[0];
        const item = items[i].item;
        assert.equal(item.name, project.title);
        assert.equal(item.url, site + '/projects#' + project.id);
        assert.equal(home.includes('href="/projects#' + project.id + '"'), !!project.featured);
        assert.ok(section.includes(project.question));
        assert.ok(section.includes(project.detail));
        assert.ok(section.includes(project.decision));
        assert.equal(item.workExample?.url, project.liveUrl);
        assert.equal(section.includes('>Live demo '), Boolean(project.liveUrl));
        assert.equal(section.includes('GitHub source'), project.hasSource !== false);
        if (!project.liveUrl) continue;
        const link = `href="${project.liveUrl}" target="_blank" rel="noopener noreferrer"`;
        assert.equal(new URL(project.liveUrl).protocol, 'https:');
        assert.ok(section.includes(link));
        assert.equal(home.split(link).length - 1, project.featured ? 1 : 0);
        assert.ok(!urls.has(project.liveUrl));
        urls.add(project.liveUrl);
    }
    assert.equal(urls.size, 9);
    assert.equal(profile.projects.find(p => p.id === 'rag-fastapi-stack-chatbot').liveUrl, 'https://rag.naveenb.dev/');
});

test('the router illustration, topics and work evidence have accessible destinations', () => {
    const state = career(profile);
    const home = render(profile, state);
    const archive = render(profile, state, '/projects');
    const proof = state.roles.find(role => role.highlight);
    assert.equal(proof.company, 'Atos');
    assert.ok(home.includes(`href="#${proof.id}">${proof.highlight}</a>`));
    assert.ok(home.includes(`<details id="${proof.id}" open>`));
    assert.ok(!archive.includes(proof.highlight));
    assert.equal(archive.match(/class="routing"/g).length, 1);
    assert.match(archive, /Simulate timeout/);
    assert.match(archive, /Reset simulation/);
    assert.equal(archive.match(/<article id=/g).length, profile.projects.length);
    const ids = [...archive.matchAll(/<article id="([^"]+)"/g)].map(match => match[1]);
    assert.deepEqual(ids, profile.projects.map(p => p.id));
    for (const [, id] of archive.matchAll(/href="#([^"]+)"/g)) {
        assert.ok(archive.includes(`id="${id}"`), id);
    }
    assert.equal(profile.projects.filter(project => project.featured).length, 3);
});
