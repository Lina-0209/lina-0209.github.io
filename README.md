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
- `assets/site.js`: theme and contrast preferences, navigation, and email copying.
- `assets/home.css`: responsive layout and light and dark themes.
- `assets/guidance.svg` and `assets/optics.svg`: guide dog illustration with a reduced-motion fallback and optical wave accents.
- `assets/avatar.css` and `assets/avatar*.js`: interactive character. It waves once on entry, respects reduced motion and remembers dismissal in the current tab.
- `assets/showcase.js` handles mobile navigation and accessible labels for project disclosures.
- `assets/guidance.js` and `assets/guide-shell.svg` draw the optional guide dog animation. It starts on request and pauses when the scene leaves the viewport. The text equivalent is in `#guide-description`.
- `assets/fonts/`: local fonts and corresponding OFL licenses. The Ma Shan Zheng subset covers 李楠.
- `assets/thumbs/`: small WebP previews. Each gallery link points to the original figure.
- `assets/interactions.js` supports figure viewing, scroll progress and one-time entrance transitions. Use + and − to zoom, 0 to fit, and the arrow keys to pan or switch fitted gallery images. Escape returns to the thumbnail.
- `assets/spatial-field.svg` is the decorative point pattern behind the hero artwork.
- The three links in `#journey` connect the physics, multimodal AI and embodied intelligence illustrations with the corresponding projects. The hero and footer show a separate illustrated blind pedestrian holding the robotic guide dog’s handle. The interactive avatar stays in the desktop margin or beside Beyond the Papers on smaller screens.

For a local preview, run `python3 -m http.server 8000` in this directory and open http://localhost:8000/.

This export preserves the existing homepage, English content, image galleries, avatar interactions. The homepage does not host a CV.

## Timeline imagery

The local institution marks identify the schools listed in the timeline. Each mark is decorative next to its linked school name.

- [HKUST(GZ) website icon](https://material.hkust-gz.edu.cn/wp-content/uploads/2023/04/cropped-favicon-1-1-192x192.png)
- [Shenzhen University visual identity](https://www.szu.edu.cn/xxgk/sdbs.htm)
- [Guangzhou University emblem](https://www.gzhu.edu.cn/images/img71.jpg)
