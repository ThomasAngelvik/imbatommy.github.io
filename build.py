"""Render the editable Jinja templates into the GitHub Pages directory."""
import argparse
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, StrictUndefined

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "templates"
OUTPUT = ROOT / "docs"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Report stale pages without writing")
    args = parser.parse_args()
    env = Environment(
        loader=FileSystemLoader(SOURCE),
        autoescape=True,
        undefined=StrictUndefined,
        trim_blocks=True,
        lstrip_blocks=True,
        keep_trailing_newline=True,
    )
    # Finish rendering every template before replacing any output.
    pages = {}
    for source in sorted((SOURCE / "pages").glob("*.html")):
        template = env.get_template("pages/" + source.name)
        pages[OUTPUT / source.name] = template.render(page=source.stem)
    if not pages:
        parser.error("No HTML templates found in templates/pages")

    stale = False
    for path, html in pages.items():
        if path.exists() and path.read_text(encoding="utf-8") == html:
            continue
        stale = True
        if args.check:
            print("Out of date:", path.relative_to(ROOT))
        else:
            path.write_text(html, encoding="utf-8")
            print("Built", path.relative_to(ROOT))
    if args.check and stale:
        raise SystemExit("Run python3 build.py to regenerate the pages.")
    if not stale:
        print(f"All {len(pages)} pages are up to date.")


if __name__ == "__main__":
    main()
