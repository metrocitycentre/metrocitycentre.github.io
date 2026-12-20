# Updating METROCITYCENTRE content

No build tool, database, theme engine or command line is required. Edit JSON files in GitHub's browser editor, commit the change and GitHub Pages will publish it after deployment.

## Collections

- `content/cities.json`: fictional municipalities; fields `slug`, `name`, `type`, `summary`, `status`.
- `content/projects.json`: building projects; fields `slug`, `name`, `type`, `summary`, `status`, optional `image`, optional `url`.
- `content/news.json`: development updates and fictional press releases; fields `date` (YYYY-MM-DD), `title`, `type`, `summary`, optional `url`.

Add a new object inside the JSON array, separated by a comma. Keep double quotes around field names and text. The three catalogue pages load their collections automatically.

## Editorial rules

Use `type: "Fictional civic announcement"` for in-universe press releases and `type: "Project update"` for actual development news. Do not imply fictional government notices are real public notices.

Do not add a BAT download link until a validated installable package is available. The existing Global Television images are previews only.

## Dedicated pages

A city or project can later have its own folder and `index.html` page. Set its `url` field to the page's absolute site path when ready. The catalogue renderer does not invent a link if no URL is supplied.

## Media

Put new screenshots under `assets/projects/<project-slug>/` and reference their site path in the project's `image` field. Keep filenames lowercase and use WebP where possible.

## Home page updates

The home page automatically displays up to three of the newest items from `content/news.json` (sorted by date). A real article should have a dedicated page, then its `url` field should point there. Avoid announcing releases before packages are verified.

## Existing editorial pages

- `region/downtown-city-centre/index.html` — fictional city profile.
- `news/website-launch/index.html` — real development announcement.
- `site-map/index.html` — site navigation index.

When adding a new public page, also update `sitemap.xml`. The repository's `404.html` provides a friendly fallback for missing pages.

The footer is currently duplicated in static HTML pages. When the number of pages grows substantially, consider moving to a static-site generator such as Jekyll or Eleventy for shared templates; for now, the site remains dependency-free.

## Building collections

Edit `content/collections.json` to add or change collections. Each collection gets its own page under `projects/<collection-slug>/`. The main Building Collection page lists **collections**, not individual BATs. The Series A page currently renders `content/projects.json`; as additional collections are introduced, add a `collection` field to each project and filter per collection to avoid cross-listing.

## Support portal

`/support/` reads public open issues from the website repository using GitHub's public API and provides client-side search and pagination for the first 100 open issues. The three-step request wizard opens GitHub's prefilled New Issue form; users must sign in to GitHub and explicitly submit. The future Cloudflare Worker integration will replace this submission destination. No request data is stored by this static site.

## Future editing model

Keep short catalogue metadata in JSON. For longer descriptions and Simtropolis-ready release notes, introduce one Markdown file per building, e.g. `content/buildings/global-television.md`, with fields for version, description, dependencies, installation, credits and changelog. Use a build-time renderer before relying on Markdown for public pages; plain GitHub Pages HTML does not automatically render arbitrary Markdown files into existing pages.
