# GO Matrix website

- `DESIGN.md`: the GO Matrix design system in the DESIGN.md format (lint: `npx @google/design.md lint go-matrix/DESIGN.md`).
- `tokens_to_css.py`: turns the DESIGN.md tokens into `site/tokens.css`.
- `site/`: the website served at https://www.gomatrixco.com (Cloudflare Pages project `gomatrix`).

Backup of the site before the DESIGN.md changes: commit 29348c1.

## Search (SEO)

- `site/index.html` head: title, meta description, canonical, Open Graph/Twitter tags, icons and JSON-LD (Organization "GoMatrix", WebSite, FreighMatrix).
- `site/robots.txt` and `site/sitemap.xml`: add every new page to the sitemap.
- `site/404.html`: real 404s. Without it Cloudflare Pages serves the home page for every unknown address, which is why robots.txt and sitemap.xml used to show the home page.
- `site/_headers`: `noindex` on the `*.pages.dev` copies so Google only lists www.gomatrixco.com. When the security headers from the security review are applied, merge them into this file.
- Share image: `site/media/og-image.png` (1200×630, see `share-image` in DESIGN.md).

## Inner pages

`python3 go-matrix/build_pages.py` writes `site/about/`, `site/services/`, `site/freighmatrix/` and `site/ar/` (Arabic) from the content in that script. They share `site/site.css`, which reads `tokens.css`. Add any new page to `site/sitemap.xml` and to the nav lists in the script and the home page footer.
