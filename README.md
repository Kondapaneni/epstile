# EPSTILE

A responsive React frontend for a personalized news reader. Open **View demo** to enter the sample account, or **All screens** in the footer to browse all 25 Figma views directly. The registration preview accepts the code `123456`.

## Run locally

Use Node.js 22.12 or newer and npm.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:4173/ and visit /pages/ for the screen directory. Standard links, browser history and deep links work without a server-side router.

## Deployment

Run `npm run build` and serve `dist/` as a static site. On Render use `npm ci && npm run build`, the main branch and `dist` as publish path. Each URL has its own generated index page.

## Testing

Run `npm run build`, then `CHROMIUM_PATH=/path/to/chromium npm test`. The tests serve the build locally, check every screen at phone, tablet and desktop sizes for horizontal overflow and alignment, verify in-document navigation, scroll restoration and filter persistence, and exercise the main preview flows. They never submit details to an external service.

## Project structure

- `src/pages.json` maps routes to page titles.
- `src/app.jsx` contains the screens and local demo state.
- `src/navigation.jsx` handles in-app links and browser history. Direct loads still use the generated static pages.
- `src/data.js` holds sample stories, topics, defaults and local ranking.
- `src/style.css` holds responsive layouts and the light theme.
- `public/art` contains optimized EPSTILE illustrations. DM Sans and Newsreader are bundled locally with their font licenses.

## Integration boundary

This build is a frontend demonstration. Use sample information only. The account forms validate input for demonstration and do not authenticate or protect pages. No password or code is saved. Profile information, reading history and preferences use browser storage. Log out clears demo data on this device.

The news, recommendation explanations, timestamps, AI summaries, agent activity and email log are illustrative. Topic links are for background reading. No email is sent. Replace the fixtures with the team's authenticated API and its source URLs before production use. Keep AI and email provider credentials on the server.
