# My website

Live at **https://alokxyz1112.github.io**

Plain static files. No build step. GitHub Pages serves them as they are.

## Where things live

- `index.html`: the home page (Hobee, Pill Land, the comparison, *Vedrino*, about, contact)
- `pill-land/index.html`: the Pill Land page
- `cv/`: the CV page and PDF
- `assets/css/base.css`: colours, fonts, spacing and the motion system, shared by every page
- `assets/css/site.css`, `assets/css/pill.css`: the home page and the Pill Land page
- `assets/js/site.js`, `assets/js/pill.js`: small scripts for scroll reveals, the live pill and the form
- `assets/work/`: screenshots and photos as WebP
- `assets/fonts/`: self-hosted fonts (OFL)

## Common edits

- **Rename the first app**: change `FIRST_APP_NAME` at the top of `assets/js/site.js`, and the two `data-first-app` spans in `index.html`.
- **Feedback form**: it's a placeholder. Set `action` and `data-endpoint` on `#tryForm` in `index.html` once the destination is picked.
- **Comparison table**: prices and features come from each app's Microsoft Store page. Recheck them before changing the "checked" date.

## Rules for this site

No em dashes. *Vedrino* is always in italic.
