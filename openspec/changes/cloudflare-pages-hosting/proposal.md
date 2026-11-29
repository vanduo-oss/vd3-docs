# Host vd3-docs on Cloudflare Pages

## Why

GitHub Pages is only the publisher for an already-static vite-ssg site. The
zone for `vanduo.dev` is on Cloudflare, and the next host is Cloudflare Pages
via a direct upload of `dist/`.

## What changes

`deploy.yml` keeps the Node 26 quality gates and replaces the GitHub Pages
upload with `wrangler pages deploy`. A real `/404` route emits `dist/404.html`
so unknown URLs do not fall back to the homepage. `public/CNAME` is removed.
The README, contributing guide, and deploy specs name Cloudflare Pages.

## Impact

No application routes change. Production DNS and the custom domain stay where
they are until a later cutover. The workflow needs `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID` before the first remote deploy.

## Non-goals

No Cloudflare Git build, no Workers migration, no DNS edit, and no pull request
in this change.
