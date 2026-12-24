# marcelrojas.net

Personal website, portfolio, and blog of Marcel Rojas — built with **Astro 7**, **Lightning CSS**, **Partytown**, and **Cloudflare Workers Static Assets**.

- Production: https://marcelrojas.net
- Curriculum: https://curriculum.marcelrojas.net
- Sound: https://sound.marcelrojas.net
- Colophon: https://marcelrojas.net/colophon/

## Project Structure

```text
marcelrojas/www
├── .github/workflows/ci.yml  # Bun CI (check + build)
├── public/                   # Static files served from `/`
│   ├── fonts/                # Self-hosted InterVariable & GeistMono woff2
│   ├── _headers              # Security, isolation, CSP-RO & cache headers
│   ├── apple-touch-icon.*    # PNG (180x180) & SVG touch icons
│   ├── favicon.svg           # Dark-mode-aware SVG favicon
│   ├── icon-*.png            # PWA & maskable icons
│   ├── manifest.webmanifest  # Web app manifest
│   ├── opensearch.xml        # OpenSearch descriptor
│   ├── robots.txt            # Crawler rules
│   └── sw.js                 # Service worker (shell + runtime + offline fallback)
├── src/
│   ├── assets/               # Optimized images, icons, captions & media
│   ├── components/           # UI components & decorators (Grain, GrainSvg, Clock)
│   ├── content/              # Content collections (blog, portfolio)
│   ├── data/                 # Static JSON data (featured.json)
│   ├── i18n/                 # Existing translation strings & helpers
│   ├── layouts/              # Layout, BlogPost, ShowcasePost, ErrorPage
│   ├── lib/                  # encEmail, jsonLD, utils, i18n dictionary (migration target)
│   ├── pages/                # File-based routes, [...locale]/ migration routes, subdomains/, offline
│   ├── styles/               # variables.css (design tokens) & global.css
│   └── types/                # Site constants & shared types
├── AGENTS.md                 # Browser support policy & agent guidelines
├── astro.config.mjs          # Astro config (static, trailingSlash: 'always', lightningcss)
├── worker.js                 # Cloudflare Worker (apex redirects & subdomain routing)
└── wrangler.jsonc            # Cloudflare Workers Static Assets config
```

## Commands

| Command | Action |
| :--- | :--- |
| `bun install` | Install dependencies |
| `bun run dev` | Start local dev server at `localhost:4321` |
| `bun run check` | Run `astro sync && astro check && tsc --noEmit` |
| `bun run build` | Build production static site to `./dist/` |
| `bun run preview` | Preview `./dist/` locally |
| `bun run deploy` | Deploy to Cloudflare Workers via Wrangler |

## Browser Support & Notes

See [AGENTS.md](./AGENTS.md) for the browser support policy (Baseline Newly Available, progressive enhancement only, zero external polyfills).

To manually compare the active `<canvas>` grain overlay against the zero-JS SVG/CSS alternative, temporarily swap `<Grain />` for `<GrainSvg />` in `src/layouts/Layout.astro`.
