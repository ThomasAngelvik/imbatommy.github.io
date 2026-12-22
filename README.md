# UiS MoonLab — Daylight

## Preview locally

From the repository root, run `python3 preview.py`. This builds the templates and serves the site only on this computer. Visit [Home](http://127.0.0.1:8000/), [Our team](http://127.0.0.1:8000/team) or [Sponsors](http://127.0.0.1:8000/sponsors). Stop with Ctrl+C. Use `python3 preview.py --port 8001` if port 8000 is busy.

After template edits, run `python3 build.py` in another terminal and refresh the browser, or restart the preview. For offline use, open `docs/index.html` directly after building. Neither command publishes the site.

If Jinja is missing, set up a local environment once with `python3 -m venv .venv`, activate it with `source .venv/bin/activate`, then run `python3 -m pip install -r requirements.txt`. Activate the environment in each new terminal.

## GitHub Pages

**Before the first push with this migration**, open Settings → Pages → Build and deployment and set Source to **GitHub Actions**. Confirm the custom domain remains `uismoonlab.no`. The previous branch-based source needs HTML committed in `docs/` and will no longer work once the generated files are untracked.

Commit the workflow, templates, build and preview scripts, requirements, ignore rules and site assets together with the removal of the generated HTML from Git. Review new files in `git status` before pushing. A push to `main` runs [Publish MoonLab](.github/workflows/pages.yml), builds from a fresh checkout and deploys only `docs/`. You can also run the workflow manually on `main`. Check the Actions tab for the deployment result. Keep both CNAME files and `docs/.nojekyll`.

## Shared HTML templates

Edit [templates/base.html](templates/base.html) for the header, navigation, contact email and layout, footer, shared metadata, styles and scripts. Each file in [templates/pages](templates/pages) extends the base and supplies its title, description, social preview, page content, contact text and actions.

To build and verify the local HTML without starting the server, run the following commands.

```sh
python3 build.py
python3 build.py --check
```

Git ignores generated `docs/*.html` files. Edit and commit the templates. Direct edits to generated HTML will be overwritten. The check command reports stale output without writing files. Changes to CSS, JS and images take effect directly.

### Adding a page

Copy [templates/pages/team.html](templates/pages/team.html) to a new lowercase filename in the same folder. Replace the page variables, content and actions, and remove any unused page-specific styles and scripts. The builder discovers all HTML files in that folder and derives the canonical URL from each filename.

Add the new link to the navigation in the base template, following the existing active-page condition. For direct file previews, add the new extensionless link to the selector in `docs/assets/js/ui.js`. Rebuild and test the navigation at desktop and phone widths.

## File layout

The build writes `index.html`, `team.html` and `sponsors.html` into `docs/`. GitHub Pages serves them at `/`, `/team` and `/sponsors`. Paths in HTML start at the page. Paths in CSS start at the stylesheet.

| Folder | Contents |
| --- | --- |
| `docs/assets/css/` | Stylesheets |
| `docs/assets/js/` | MoonLab scripts, including the scanner and sponsor animations |
| `docs/assets/js/vendor/` | Anime.js, ECharts and Hairline |
| `docs/assets/fonts/` | WOFF2 fonts |
| `docs/assets/images/svg/` | Vector logos, icons and illustrations |
| `docs/assets/images/png/` | Touch icon and other PNG files |
| `docs/assets/images/jpg/` | JPEG social previews |
| `docs/assets/images/webp/` | WebP homepage and team artwork |
| `docs/assets/licenses/` | Font and library licenses and notices |

## Sponsors

### Homepage · Ridge run

Add the sponsor logo to `docs/assets/images/svg/` for SVG or `docs/assets/images/png/` for PNG. In [templates/pages/index.html](templates/pages/index.html), find `class="sponsor-logos"` and add one image inside that span, alongside UiS. For example, a medium sponsor would use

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

The homepage strip links to [the sponsors page](templates/pages/sponsors.html). The Moon and orbit in `docs/assets/js/sponsor-orbit.js` use Canvas and the scanner’s local Hairline library. Visitors can drag the Moon, move a logo along the ring or select it to reach the corresponding profile. The orbit is centered on the Moon. Logos pass behind it and return to the foreground on keyboard focus. Visitors who prefer reduced motion can move the scene by dragging.

To include a new sponsor on this page as well, copy the `.supporter` article in `templates/pages/sponsors.html`, give it a unique ID and update its logo, links and description. Copy the `.satellite` link in the same file, point its `href` at the new ID and set its white icon, image alt text (the sponsor’s name) and accessible label. The sphere outline is shared by all logos in `docs/assets/images/svg/satellite.svg`. The animation spaces the logos evenly around the ring. Check spacing on mobile and refresh the static illustration in `docs/assets/images/svg/lunar-contours.svg` and the social preview in `docs/assets/images/jpg/sponsors-preview.jpg`. Both pages use `docs/assets/css/sponsors.css`.

The English UiS logo in `docs/assets/images/svg/uis.svg` comes from the [university’s English homepage](https://www.uis.no/en). The orbit uses its monogram in white (`docs/assets/images/svg/uis-monogram.svg`). The lunar terrain is an illustration.

## Our team

After building, open `docs/team.html` directly for an offline preview.

The five teams have three sample profiles each. Confirm descriptions and replace placeholders before publishing. Edit the roster in `templates/pages/team.html`. The full grid stays readable without JavaScript.

1. Edit team summaries in the filter's `<option data-description>` attributes.
2. In `#members`, duplicate or remove an entire `<li>` for each member. Set `data-team` to the corresponding option value. Update the name, role, group and profile text in `data-description`.
3. Keep the placeholder or replace the inner photo span in `.frame` with `<img class="photo" src="assets/images/webp/filename.webp" alt="" width="640" height="640">`. Use a square portrait.
4. Test filters, grid/list switching and contact links on desktop and mobile.

The directory uses `docs/assets/js/team.js` and `docs/assets/css/team.css`.

## Editing

- `templates/pages/index.html` contains the homepage copy, role emails and rover drawing.
- `docs/assets/css/core.css`, `daylight.css` and `scanner.css` control typography, layout and the original scanner.
- `docs/assets/js/systems.js` connects the ECharts graph and schematic.
- `docs/assets/js/ui.js` handles navigation and the team selector. `email.js` handles copying the contact address.
- `docs/assets/js/rover-scan.js` draws the interactive scanner using Hairline.

The rover artwork is a concept illustration. The scanner shows an imagined lava tube network.
