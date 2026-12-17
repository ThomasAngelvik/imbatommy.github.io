# UiS MoonLab

A static website for the University of Stavanger student lunar rover team.

## Preview in VS Code

1. Open the `UiS-MoonLab` folder in VS Code.
2. Install Python 3 if it is missing.
3. Open the Command Palette, select **Tasks: Run Task**, and choose **Preview UiS MoonLab**.
4. Open [the local preview](http://127.0.0.1:8000/). Refresh after edits and press Ctrl+C in the task terminal to stop the preview.

You can also run `python3 -m http.server 8000 --bind 127.0.0.1 --directory docs` from this folder. On Windows, use `py -3` in place of `python3`. Python is only used for local preview.

## Publish with GitHub Pages

1. Copy the contents of this folder into the root of the GitHub repository. Commit and push them to `main` or the branch you intend to publish.
2. In the repository, open **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose `main` (or your publishing branch) and `/docs`, then click **Save**.
4. When GitHub finishes the deployment, use **Visit site** on the same settings page.

GitHub Pages serves `docs/index.html` as the homepage. The empty `docs/.nojekyll` file disables Jekyll. No custom workflow or build command is needed. Relative asset URLs support a project site hosted at `https://<owner>.github.io/<repository>/`. [GitHub Pages publishing guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Editing and review

- **Explore the Rover** opens the interactive lava tube simulation. Move the pointer across the landscape, tap or drag horizontally, or focus the scene and use the arrow keys. Home and End take the rover to either edge. Only the area inside the current scan is visible.
- `docs/rover-scan.js` draws the rover, landscape and illustrative tunnel network in SVG. Change `--tunnel-color` in the `.scan` rule in `docs/styles.css` to recolor all tunnel contours. The illustration contains no measured lunar data.
- The [Hairline drawing engine](https://github.com/lucasmarkes/hairline/tree/main/skills/hairline-create) is included in `docs/vendor/` with its MIT license. No install or build is needed.
- To update the existing MoonLab site, copy `docs/index.html`, `docs/styles.css`, `docs/rover-scan.js` and the `docs/vendor/` folder into the corresponding paths in the publishing repository. Preserve its existing `CNAME` file if present.
- Edit page content in `docs/index.html`, styles in `docs/styles.css`, and the mobile menu in `docs/site.js`.
- The rover images in `docs/assets/` are labeled as concept illustrations.
- The Get Involved section links to the team’s recruitment email and Instagram account.
- The SVGs in `logo-options/` are alternatives for review. Open `lunar-horizon-variations.svg` to compare the three Lunar Horizon refinements. GitHub Pages publishes only `docs/`.
- The site loads its typefaces from Google Fonts and uses system fonts when those are unavailable.
