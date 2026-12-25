# zaiika.com

The public "coming soon" page for Zaiika, built with Vite, React, Tailwind and shadcn/ui.

| Task | Command |
|---|---|
| Install | `npm ci` (Node 24, see `.nvmrc`) |
| Run locally | `npm run dev` |
| Build | `npm run build` |
| Check colour contrast (WCAG AA) | `npm run check:contrast` |

Pages: the home page (`index.html`), the privacy notice (`privacy/index.html`) and the contact page (`contact/index.html`), each its own Vite entry so GitHub Pages serves `/privacy/` and `/contact/` as static files. The grievance officer and contact email live in `src/lib/legal.ts`; the officer shows "to be named" until it is set. The privacy text is a draft for a lawyer to review, and must say the same as the app's `/privacy` page.

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`). `public/CNAME` serves it on `zaiika.com`.

Only public content belongs in this repository. Product code and plans live in private repositories.
