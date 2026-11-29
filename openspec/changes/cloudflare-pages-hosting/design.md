# Design

The site is flat HTML from vite-ssg (`/guides/getting-started` →
`dist/guides/getting-started.html`). Cloudflare Pages serves that file at the
extensionless path. GitHub Actions keeps the Node 26 build because Pages build
images are not the repo's toolchain.

A root `404.html` is required. Without it, Pages serves `index.html` with
status 200 for missing paths. vite-ssg drops the catch-all route, so `/404`
is a normal route that renders the existing not-found page and writes
`dist/404.html`. The sitemap already omits `/404`.

`wrangler.jsonc` names the project `vd3-docs` and points
`pages_build_output_dir` at `dist`. The deploy command still passes `dist` and
`--project-name` so the workflow does not depend on an implicit config lookup.
