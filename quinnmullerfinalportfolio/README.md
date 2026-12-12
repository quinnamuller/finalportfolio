# Quinn Muller — Portfolio

A static site that runs on GitHub Pages.

## Pages
- `index.html`: home, with the typewriter heading, the intro video (`media/intro.mp4`) and the latest Indie Interstate posts
- `work.html`: News Reporting (reporting clips)
- `indie-interstate.html`: the live Substack feed, a subscribe box and Spotify playlists
- `about.html`: bio and resume
- `home.html`: redirects to `index.html`, so the old class-site URL still works

## How the Substack page stays current
1. **GitHub Action** (`.github/workflows/update-substack.yml`): every 3 hours it reads `https://indieinterstate.substack.com/feed` and commits any new posts to `data/substack.json`. To run it right away, open **Actions → Update Indie Interstate posts → Run workflow**.
2. **Live check in the browser** (`assets/site.js`): each visit also reads the feed through rss2json.com, so a post shows up within about an hour, even before the Action runs.

Nothing needs to be done by hand when a new post is published.

## Editing
- The nav, footer links and social icons live at the top of `assets/site.js` (`SOCIAL`, `PAGES`).
- Scroll animations: the list of things that animate in is `REVEAL` in `assets/site.js`. Visitors who turn on reduced motion in their device settings see everything without animation.
- Colors and fonts are at the top of `assets/style.css`.

## Publishing
Upload everything in this folder, including the hidden `.github` folder, to the **root** of a GitHub repo. Then turn on **Settings → Pages → Deploy from branch → main / root**. The Action only runs when `.github/workflows` is at the repo root.
