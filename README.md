# Naveen Busiraju · naveenb.dev

Server-rendered portfolio with a project archive, professional profile and downloadable résumé.

## Preview locally

Run the preview on [localhost:3531](http://localhost:3531) with Docker Desktop.

```sh
docker compose -f compose.local.yaml up --build -d --wait
```

Re-run the command after changes. To stop just this preview, use `docker compose -f compose.local.yaml down`. The local configuration binds to loopback, builds this checkout and does not start Watchtower.

For Node.js 22 development, use `npm ci`, `npm test` and `npm start`. The default URL is [localhost:3000](http://localhost:3000).

## Content

- `data/profile.json` contains the profile, experience and project descriptions. Set `featured` on the three projects shown on the homepage and résumé. The illustrations in `lib/figures.js` use their repository IDs. Keep projects in display order, with the router first and the remaining entries grouped by `category`. The structured list follows that order.
- The router diagram in `lib/router-study.js` simulates a timeout in the browser without calling a model. The Live demo link opens the actual application. Each project’s notes can be shared using `/projects#<repository-id>`.
- `lib/career.js` evaluates the current and next roles on each request in the Asia/Kolkata time zone. The final day at LatentView is 22 December 2026. U.S. Bank becomes current on 23 December 2026. The server, social previews, structured data and résumé download share the same selection.
- `scripts/resume.py` builds two public, one-page PDFs without a phone number. After editing the profile, install ReportLab with `python -m pip install reportlab` and regenerate with `python scripts/resume.py`. Keep both outputs in `data/`. Only `/resume.pdf` is served.
- `public/js/study.js` draws three parametric curves. Motion pauses off-screen and starts paused when reduced motion is requested. The first study has a static fallback for browsers without JavaScript.
- All fonts and images are local. The font licences are under `public/fonts`.

## Search and deployment

The three canonical routes are `/`, `/about` and `/projects`. Their HTML, headings, links and structured data are available without JavaScript. The public origin and route list in `lib/search.js` also supply `/robots.txt` and `/sitemap.xml`. Update the origin there if the public hostname changes.

The existing GitHub Actions workflow publishes a container image when changes reach `main`. The separate deployment file `docker-compose.yml` maps port 3529 and uses Watchtower. The local preview does not change the deployed service.

After an approved deployment, verify that the public homepage, profile, projects, robots file and sitemap return HTTP 200 over HTTPS. Submit [the sitemap](https://naveenb.dev/sitemap.xml) in [Google Search Console](https://search.google.com/search-console) and inspect each page, including the profile after the job transition. The `liveUrl` field in the project data enables its demo link on the site. Verify the destination against the actual project before adding it.
