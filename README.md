# UiS MoonLab — Daylight

Open [the homepage](docs/index.html) in a browser to review the site offline. For a local server, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` from the repository root and visit [the local preview](http://127.0.0.1:8000/).

## GitHub Pages

The static site is in `docs/`. All fonts, scripts and artwork are local. No build step is required. Keep `docs/.nojekyll` and both `CNAME` files for the existing [UiS MoonLab domain](https://uismoonlab.no/). Both pages use this domain for canonical URLs and social previews.

## File layout

Keep the two HTML pages in `docs/` so the homepage and `sponsors.html` retain their URLs. Paths in HTML start at the page. Paths in CSS start at the stylesheet.

| Folder | Contents |
| --- | --- |
| `docs/assets/css/` | Stylesheets |
| `docs/assets/js/` | MoonLab scripts, including the scanner and sponsor animations |
| `docs/assets/js/vendor/` | Anime.js, ECharts and Hairline |
| `docs/assets/fonts/` | WOFF2 fonts |
| `docs/assets/images/svg/` | Vector logos, icons and illustrations |
| `docs/assets/images/png/` | Touch icon and other PNG files |
| `docs/assets/images/jpg/` | JPEG social previews |
| `docs/assets/images/webp/` | WebP homepage artwork |
| `docs/assets/licenses/` | Font and library licenses and notices |

## Sponsors

### Homepage · Ridge run

Add the sponsor logo to `docs/assets/images/svg/` for SVG or `docs/assets/images/png/` for PNG. In [docs/index.html](docs/index.html), find `class="sponsor-logos"` and add one image inside that span, alongside UiS. For example, a medium sponsor would use

```html
<img data-class="2" src="assets/images/svg/example.svg" alt="Example sponsor">
```

Use the sponsor’s actual name and file path. To change its prominence, edit only `data-class`.

| Class | Logo size |
| --- | --- |
| 1 | Large |
| 2 | Medium |
| 3 | Small |

One sponsor appears beside the rover. With several sponsors, the highest class present appears above the route and the remaining logos appear below it. The layout wraps on narrow screens. No animation settings or positions need editing. The drawing lives in `docs/assets/js/ridge-run.js`.

### Sponsor profiles and Moon orbit

The homepage strip links to [the sponsors page](docs/sponsors.html). The Moon and orbit in `docs/assets/js/sponsor-orbit.js` use Canvas and the scanner’s local Hairline library. Visitors can drag the Moon, move a logo along the ring or select it to reach the corresponding profile. The orbit is centered on the Moon. Logos pass behind it and return to the foreground on keyboard focus. Visitors who prefer reduced motion can move the scene by dragging.

To include a new sponsor on this page as well, copy the `.supporter` article in `docs/sponsors.html`, give it a unique ID and update its logo, links and description. Copy the `.satellite` link in the same file, point its `href` at the new ID and set its white icon, image alt text (the sponsor’s name) and accessible label. The sphere outline is shared by all logos in `docs/assets/images/svg/satellite.svg`. The animation spaces the logos evenly around the ring. Check spacing on mobile and refresh the static illustration in `docs/assets/images/svg/lunar-contours.svg` and the social preview in `docs/assets/images/jpg/sponsors-preview.jpg`. Both pages use `docs/assets/css/sponsors.css`.

The English UiS logo in `docs/assets/images/svg/uis.svg` comes from the [university’s English homepage](https://www.uis.no/en). The orbit uses its monogram in white (`docs/assets/images/svg/uis-monogram.svg`). The lunar terrain is an illustration.

## Editing

- `docs/index.html` contains the page copy, role emails, social links, and the rover drawing.
- `docs/assets/css/core.css`, `daylight.css` and `scanner.css` control typography, layout and the original scanner.
- `docs/assets/js/systems.js` connects the ECharts graph and schematic.
- `docs/assets/js/ui.js` handles navigation and the team selector. `email.js` handles copying the contact address.
- `docs/assets/js/rover-scan.js` draws the interactive scanner using Hairline.

The rover artwork is a concept illustration. The scanner shows an imagined lava tube network.
