# UiS MoonLab — Daylight

Open [the homepage](docs/index.html) in a browser to review the site offline. For a local server, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` from the repository root and visit [the local preview](http://127.0.0.1:8000/).

## GitHub Pages

The static site is in `docs/`. All fonts, scripts and artwork are local. No build step is required. Keep `docs/.nojekyll` and both `CNAME` files for the existing [UiS MoonLab domain](https://uismoonlab.no/). The canonical URL and social preview in `docs/index.html` use this domain.

The alternative designs in `logo-options/` are outside the published folder.

## Editing

- `docs/index.html` contains the page copy, role emails, social links, and the rover drawing.
- `docs/assets/core.css`, `daylight.css` and `scanner.css` control typography, layout and the original scanner.
- `docs/assets/systems.js` connects the ECharts graph and schematic.
- `docs/assets/ui.js` handles navigation and the team selector. `email.js` handles copying the contact address.
- `docs/assets/vendor/` and `docs/assets/fonts/` include the libraries, fonts and license files.

The rover artwork is a concept illustration. The scanner shows an imagined lava tube network.
