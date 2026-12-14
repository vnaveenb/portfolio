const path = require('node:path');
const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const profile = require('./data/profile.json');
const { career } = require('./lib/career');
const render = require('./lib/render');

const { site, routes, sitemap } = require('./lib/search');
const app = express();
const port = process.env.PORT || 3000;

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
}));
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'"],
            fontSrc: ["'self'"],
            imgSrc: ["'self'"],
            objectSrc: ["'none'"],
            frameAncestors: ["'none'"],
            baseUri: ["'self'"],
            upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null,
        },
    },
}));
app.use((req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    next();
});
app.use(compression());

// Recompute the role on each page request, including in long-running containers.
app.get('/robots.txt', (req, res) => res.type('txt').send('User-agent: *\nAllow: /\nSitemap: ' + site + '/sitemap.xml\n'));
app.get('/sitemap.xml', (req, res) => res.type('application/xml').send(sitemap));
app.get(routes, (req, res) => {
    const route = req.path.toLowerCase().replace(/\/$/, '') || '/';
    if (req.path !== route) return res.redirect(301, route);
    res.set('Cache-Control', 'no-cache').send(render(profile, career(profile), route));
});
app.get('/resume.pdf', (req, res) => {
    const edition = career(profile).next ? 'upcoming' : 'current';
    res.set('Cache-Control', 'no-cache').download(
        path.join(__dirname, 'data', `resume-${edition}.pdf`), 'Venkata-Naveen-Busiraju.pdf'
    );
});

app.use(express.static(path.join(__dirname, 'public'), { index: false, maxAge: '1h' }));
app.use((req, res) => res.status(404).type('html').send('<h1>Page not found</h1><a href="/">Go home</a>'));

if (require.main === module) {
    const server = app.listen(port, () => console.log(`Portfolio running at http://localhost:${port}`));
    process.on('SIGTERM', () => server.close());
}

module.exports = app;
