"""Build the site from the template, the views script and the exported data.

    python -m src.site.build

Writes site/artifact.html (the page body, as published to the private claude.ai artifact) and
site/index.html (a complete document for any static host or opening from disk: title, description
and font links moved into <head>, an inline favicon and a noindex tag, with robots.txt and .nojekyll
beside it). The page needs no server: the data sits inside it, and only d3 and Google Fonts load from
public CDNs.
"""
from __future__ import annotations

import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SITE = ROOT / "site"

# the parking-sign mark from the header, inline so the self-hosted page needs no icon file
FAVICON = ('<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 64 64%27%3E'
           '%3Crect width=%2764%27 height=%2764%27 rx=%2712%27 fill=%27%23033470%27/%3E%3Ctext x=%2732%27 y=%2746%27 font-family=%27Arial,sans-serif%27 '
           'font-size=%2738%27 font-weight=%27700%27 fill=%27white%27 text-anchor=%27middle%27%3EP%3C/text%3E%3C/svg%3E">')

SKELETON_STYLE = (":root{color-scheme:light;box-sizing:border-box}*,*::before,*::after{box-sizing:inherit}"
                  "body{margin:0;font:14px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}"
                  "img{max-width:100%}[hidden]{display:none!important}"
                  ":root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}")


def body_html() -> str:
    template = (HERE / "template.html").read_text(encoding="utf-8")
    views = (HERE / "views.js").read_text(encoding="utf-8").rstrip("\n")
    data = (SITE / "data.json").read_text(encoding="utf-8")
    assert template.count("__VIEWS__") == 1 and template.count("__DATA__") == 1, "template placeholders"
    if "</script" in data:
        raise ValueError("data.json must not contain a closing script tag")
    return template.replace("__VIEWS__", views, 1).replace("__DATA__", data, 1)


def standalone(body: str) -> str:
    # move the leading title, meta and link tags into <head>, where browsers and link previews read them
    head_tags, rest = [], body
    while True:
        m = re.match(r"\s*(<title>.*?</title>|<meta [^>]*>|<link [^>]*>)", rest, re.S)
        if not m:
            break
        if "claude:" not in m.group(1):
            head_tags.append(m.group(1))
        rest = rest[m.end():]
    return ("<!doctype html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n"
            "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n"
            "<meta name=\"robots\" content=\"noindex, nofollow\">\n"
            f"<style>{SKELETON_STYLE}</style>\n" + "\n".join(head_tags) + "\n" + FAVICON +
            "\n</head>\n<body>\n" + rest.lstrip("\n") + "\n</body>\n</html>\n")


def main():
    body = body_html()
    (SITE / "artifact.html").write_text(body, encoding="utf-8")
    (SITE / "index.html").write_text(standalone(body), encoding="utf-8")
    (SITE / ".nojekyll").write_text("")
    # the self-hosted copy stays out of search results; delete both the tag and this file to make it findable
    (SITE / "robots.txt").write_text("User-agent: *\nDisallow: /\n")
    print(f"wrote site/index.html ({(SITE / 'index.html').stat().st_size / 1e6:.1f} MB) and site/artifact.html")


if __name__ == "__main__":
    main()
