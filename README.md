# Nan Li — Academic Homepage

Static academic homepage for Nan Li (李楠).

Public address: https://lina-0209.github.io/

## Publishing

Use the public repository `Lina-0209/lina-0209.github.io`.
In **Settings → Pages**, select **Deploy from a branch**, then **main / (root)**.
The site is plain HTML, CSS and JavaScript; no build step or package installation is required.
The `.nojekyll` file keeps GitHub Pages from processing these static files with Jekyll.

## Updating

- `index.html`: English content and page structure.
- `assets/site.js`: theme preference, navigation, and email copying.
- `assets/home.css`: responsive layout and light and dark themes.
- `assets/guidance.svg` and `assets/optics.svg`: guide dog illustration with a reduced-motion fallback and optical wave accents.
- `assets/avatar.css` and `assets/avatar*.js`: interactive character. It waves once on entry, respects reduced motion and remembers dismissal in the current tab.
- `assets/showcase.js`: mobile menu.
- `assets/fonts/`: local fonts and corresponding OFL licenses. The Ma Shan Zheng subset covers 李楠.
- `assets/thumbs/`: small WebP previews. Each gallery link points to the original figure.
- `assets/interactions.js`: image galleries.

For a local preview, run `python3 -m http.server 8000` in this directory and open http://localhost:8000/.

This export preserves the existing homepage, English content, image galleries, avatar interactions. The homepage does not host a CV.
