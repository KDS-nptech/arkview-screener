"""Write the method, limits, calibration and refine docs from the text and numbers the page shows.

    python -m src.site.docs

Reads site/data.json, so the docs say exactly what the site says. docs/limitations.md ends with
docs/review_fixes.md, the record of both independent reviews and what changed.
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
DOCS = ROOT / "docs"


def pct(v, dp=1):
    return "n/a" if v is None else f"{v * 100:.{dp}f}%"


def money(v):
    if v is None:
        return "n/a"
    return f"${v / 1e6:.1f}M" if abs(v) >= 1e6 else f"${v:,.0f}"


def methodology(D: dict) -> str:
    out = ["# Methodology", "", D["meta"]["methods_lead"], ""]
    for m in D["methods"]:
        out += [f"## {m['title']}", ""] + [p + "\n" for p in m["body"]]
    out += ["## ROI Defaults", "", D["params"]["roi_note"], "",
            "| Input | Default | Source |", "|---|---|---|"]
    for s in D["params"]["sources"]:
        src = s["source"] + (f" ({s['url']})" if s.get("url") else "")
        out.append(f"| {s['input']} | {s['value']} | {src} |")
    rf = D["params"]["rate_fit"]
    out += ["", f"Metros outside the {rf['n']} researched ones take rates fitted on metro size: monthly rate rising with metro jobs "
                f"to the power {rf['monthly']['b']:.2f} (R2 {rf['monthly']['r2']}), daily to the power {rf['daily']['b']:.2f} "
                f"(R2 {rf['daily']['r2']}), clipped to the researched range.", ""]
    return "\n".join(out)


def limitations(D: dict) -> str:
    out = ["# Limitations", "", D["meta"]["headline_limit"], ""]
    for l in D["limits"]:
        out += [f"## {l['title']}", "", f"**What:** {l['what']}", "", f"**Done:** {l['done']}", "", f"**What would improve it:** {l['improve']}", ""]
    fixes = DOCS / "review_fixes.md"
    if fixes.exists():
        out += [fixes.read_text(encoding="utf-8").strip(), ""]
    return "\n".join(out)


def calibration(D: dict) -> str:
    m = D["meta"]
    out = ["# Calibration and Checks", "", m["calibration_lead"], "", "## Arkview's Six Garages", "",
           "| Garage | Address | Spaces | Jobs within 800 m | Leave-one-out percentile | Jobs-only percentile | Acquisition |", "|---|---|---|---|---|---|---|"]
    loo = {r["garage"]: r for r in D["profile"]["leave_one_out"]}
    for a in D["arkview"]:
        r = loo.get(a["garage"], {})
        out.append(f"| {a['garage']} | {a['address']} | {a['spaces']} | {a['jobs_800']:,.0f} | {r.get('loo_percentile', 'n/a')} | {r.get('jobs_only_percentile', 'n/a')} | {a.get('acq_text') or 'not public'} |")
    out += ["", m["loo_text"], "", "## Sale Comps", "", m["comps_text"], "",
            "| Garage | City | Date | Counted | Buyer | Spaces | Price | Source |", "|---|---|---|---|---|---|---|---|"]
    for c in D["comps"]:
        out.append(f"| {c['name']} | {c['city']}, {c['state']} | {c['date']} | {'investor trade' if c.get('investor') else (c.get('note') or 'not counted')} | {c.get('buyer') or ''} | {c.get('spaces') or ''} | {money(c.get('price'))} | {c.get('url') or ''} |")
    out += ["", "## Revenue Checks", "", m["checks_text"], "", "### Posted Rates at Arkview's Garages", "", m["posted_note"], "",
            "| Garage | Model day rate | Posted day max | Model as share of posted | Platform | Listing |", "|---|---|---|---|---|---|"]
    for r in D["checks"]["posted"]["rows"]:
        out.append(f"| {r['garage']} | ${r['model_day_rate']:.0f} | {('$%.0f' % r['posted_day_max']) if r.get('posted_day_max') else (r.get('other') or 'n/a')} | {pct(r.get('ratio_model_to_posted_day'), 0)} | {r.get('platform') or ''} | {r.get('url') or ''} |")
    mic = D["checks"]["mic"]
    out += ["", "### Mobile Infrastructure (calibration)", "", m["mic_note"], "",
            f"Reported revenue per space ~${mic['reported_revpas_annual']:,.0f} a year; {mic['found']} of {mic['garages']} garages found; source {mic['source']}.", "",
            "| Garage | City | Stalls | Matched structure | Modeled revenue per space |", "|---|---|---|---|---|"]
    for r in mic["rows"]:
        out.append(f"| {r['name']} | {r['city']}, {r['state']} | {r.get('stalls') or ''} | {r.get('matched') or ''} | ${r['modeled_per_space']:,.0f} |")
    out += ["", "### Listings That State an NOI", "", "| Listing | City | Spaces | Price | Stated NOI | Modeled NOI | Model as share of stated |", "|---|---|---|---|---|---|---|"]
    for r in D["checks"]["stated_noi"]:
        out.append(f"| {r['name']} | {r['city']}, {r['state']} | {r['spaces']} | {money(r.get('price'))} | {money(r['stated'])} | {money(r['modeled'])} | {pct(r['ratio'], 0)} |")
    cap = D["capacity"]
    out += ["", "## Size", "", f"Spaces per garage are estimated from footprint and levels at a fitted ~{cap['m2_per_space']:.0f} m2 per space "
            f"on {cap['n']:,} garages with a capacity tag: holdout median error {cap['holdout_median_abs_pct_error']}%, "
            f"{cap['holdout_within_25pct']}% within 25%. Where the level count is a default, the median error is "
            f"{cap['default_levels']['median_abs_pct_error']}% ({cap['default_levels']['within_25pct']}% within 25%).", ""]
    return "\n".join(out)


def refine(D: dict) -> str:
    out = ["# Refine With Arkview's Own Data", "", D["meta"]["refine_lead"], ""]
    for r in D["refine"]:
        out += [f"## {r['title']} ({r['tag']})", "", r["body"], "", f"**What changes:** {r['changes']}", ""]
    return "\n".join(out)


def main():
    D = json.loads((ROOT / "site/data.json").read_text(encoding="utf-8"))
    DOCS.mkdir(exist_ok=True)
    for name, fn in [("methodology.md", methodology), ("limitations.md", limitations), ("calibration.md", calibration), ("refine.md", refine)]:
        (DOCS / name).write_text(fn(D), encoding="utf-8")
    print("wrote docs/methodology.md, limitations.md, calibration.md, refine.md")


if __name__ == "__main__":
    main()
