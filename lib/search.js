const { dateLabel } = require('./career');

const site = 'https://naveenb.dev';
const routes = ['/', '/about', '/projects'];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(route => `  <url><loc>${site}${route}</loc></url>`).join('\n')}
</urlset>`;

function metadata(data, state, route) {
    const { personal, social } = data;
    const { current, next, headline } = state;
    const canonical = site + route;
    const role = `${current.title} at ${current.company}`;
    const pages = {
        '/': {
            title: `${personal.name} | ${headline} in Chennai`,
            description: `${personal.shortName}, ${role} in Chennai. ${next ? `Joining ${next.company} as ${next.title} on ${dateLabel(next.start)}. ` : ''}Explore AI agents, RAG systems and cloud engineering projects.`,
        },
        '/about': {
            title: `About ${personal.name} | Experience & credentials`,
            description: `${personal.name} is a generative AI engineer in Chennai and ${role}. Explore his work at Atos, computer science degrees and cloud certifications.`,
        },
        '/projects': {
            title: `AI & software projects | ${personal.name}`,
            description: `Explore ${personal.shortName}’s AI projects, including a multi-agent app builder, natural language SQL agent, RAG evaluation suite and model fallback router, with source code.`,
        },
    };
    const person = {
        '@type': 'Person', '@id': site + '/#naveen',
        name: personal.name, alternateName: personal.shortName, url: site + '/about',
        image: site + '/naveen-busiraju.jpg',
        description: `${personal.discipline} based in ${personal.location}. ${role}.`,
        jobTitle: current.title, worksFor: { '@type': 'Organization', name: current.company },
        homeLocation: { '@type': 'Place', name: personal.location },
        sameAs: Object.values(social),
    };
    if (route === '/about') {
        person.alumniOf = data.education.map(item => ({ '@type': 'CollegeOrUniversity', name: item.institution }));
        person.hasCredential = data.certifications.map(c => ({
            '@type': 'EducationalOccupationalCredential', name: c.name, url: c.url,
        }));
        person.knowsAbout = data.skills.flatMap(group => group.items);
    }

    const website = {
        '@type': 'WebSite', '@id': site + '/#website', url: site + '/',
        name: personal.shortName, alternateName: [personal.name, 'naveenb.dev'],
        author: { '@id': person['@id'] },
    };
    const page = {
        '@id': canonical + '#page', url: canonical,
        '@type': route === '/projects' ? 'CollectionPage' : route === '/about' ? 'ProfilePage' : 'WebPage',
        name: pages[route].title, description: pages[route].description,
        isPartOf: { '@id': website['@id'] }, author: { '@id': person['@id'] },
        mainEntity: person,
    };
    const graph = [website, page];
    if (route === '/projects') {
        graph.push(person);
        page.mainEntity = {
            '@type': 'ItemList', name: 'Software projects',
            itemListElement: data.projects.map((project, index) => ({
                '@type': 'ListItem', position: index + 1,
                item: {
                    '@type': project.hasSource === false ? 'CreativeWork' : 'SoftwareSourceCode',
                    name: project.title, description: project.summary, url: canonical + '#' + project.id,
                    author: { '@id': person['@id'] },
                    workExample: project.liveUrl ? { '@type': 'WebApplication', url: project.liveUrl, name: project.title } : undefined,
                    codeRepository: project.hasSource === false ? undefined : social.github + '/' + project.id,
                },
            })),
        };
    }
    const jsonLD = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<','\\u003c');
    return { ...pages[route], canonical, jsonLD };
}

module.exports = { site, routes, sitemap, metadata };
