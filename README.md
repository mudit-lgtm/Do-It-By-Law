# Do It By Law: tattoo age laws

Static site (no framework) at https://tattoo.doitbylaw.com. Plain HTML, `css/`, and `js/`.

## Structure
- `index.html`, `<state>.html` (50 pages), `comparison.html`, `map.html`, `tool.html`, `consent-form.html`, `can-you-get-a-tattoo-under-18.html`
- `faq.html`, `resources.html`, `body-modification.html`, `blog/`, legal pages
- `js/state-data.js` is the single source of truth for state rules. The checker, map, comparison table and generated state pages all read it.

## Updating state rules
1. Edit `js/state-data.js`. Set `statute` only after confirming the citation.
2. Run `node scripts/build.js`. It regenerates the homepage, the 50 state pages, the static tables in `comparison.html` and `sitemap.xml`, and applies the shared header, footer and canonical URLs to every page. It has no dependencies.

State data was checked in December 2026 against the Wikipedia table "Legal status of tattooing in the United States" (statute-cited). Statute text itself was not read, so confirm against current law before treating an entry as authoritative.

## Retired pages
Merged or removed pages 301-redirect via `vercel.json`.
