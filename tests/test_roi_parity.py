"""The page's calculator and src/roi/model.py run the same arithmetic.

Runs the JavaScript roi() from src/site/template.html under Node on the same cases as the Python model and
checks every headline figure agrees, then checks the model's rules (exit, tax base, ground rent, stated NOI)
and that the model reproduces the returns stored in site/data.json.
"""
from __future__ import annotations

import json
import pathlib
import re  # noqa: F401  (kept for ad hoc checks)
import shutil
import subprocess

import pytest
import yaml

from src.roi.model import FIELDS, Inputs, run_dict, run_from_noi

ROOT = pathlib.Path(__file__).resolve().parents[1]
BASE = {
    "spaces": 300, "monthly_share": 0.55, "monthly_occupancy": 0.90, "transient_occupancy": 0.55,
    "monthly_rate": 300, "transient_ticket": 25, "operating_days": 330, "parking_tax": 0.0, "other_income": 0,
    "opex_pct": 0.35, "property_tax_rate": 0.015, "reserve_per_space": 150, "price": 9_000_000, "cap_rate": 0.0725,
    "acq_cost_pct": 0.02, "ltv": 0.55, "rate": 0.0725, "amort_years": 25, "io_years": 0, "revenue_growth": 0.025,
    "expense_growth": 0.03, "hold_years": 5, "exit_cap_spread": 0.0025, "sale_cost_pct": 0.02,
}
CASES = [
    {},
    {"price": None},
    {"io_years": 2, "ltv": 0.65},
    {"spaces": 100, "monthly_rate": 650, "transient_ticket": 55, "parking_tax": 0.18375, "price": 6_000_000, "opex_pct": 0.25, "ltv": 0.0},
    {"spaces": 750, "monthly_rate": 120, "transient_ticket": 10, "price": 2_800_000},
    {"spaces": 750, "monthly_rate": 120, "transient_ticket": 10, "price": 2_800_000, "exit_at_market": True},
    {"spaces": 200, "monthly_rate": 300, "transient_ticket": 25, "price": 38_500_000, "property_tax_rate": 0.00875},
    {"spaces": 149, "monthly_rate": 500, "transient_ticket": 40, "price": 5_500_000, "ground_rent": 180_000},
    {"spaces": 532, "monthly_rate": 200, "transient_ticket": 15, "ground_rent": 90_000, "price": None},
]
KEYS = ["revenue_y1", "noi_y1", "price", "equity", "exit_cap", "exit_value", "property_tax_y1", "income_value",
        "levered_irr", "unlevered_irr", "equity_multiple", "dscr_y1", "cash_on_cash_y1"]


def js_roi(cases: list[dict]) -> list[dict]:
    src = (ROOT / "src/site/template.html").read_text(encoding="utf-8")
    start = src.index("function pmt(")
    end = src.index("function garageDefaults(")
    script = src[start:end] + "\nconst cases = JSON.parse(require('fs').readFileSync(0, 'utf8'));\nconsole.log(JSON.stringify(cases.map(c => { const r = roi(c); delete r.years; return r; })));\n"
    out = subprocess.run(["node", "-e", script], input=json.dumps(cases), capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


@pytest.mark.skipif(shutil.which("node") is None, reason="node not installed")
def test_parity_with_page():
    cases = [dict(BASE, **c) for c in CASES]
    js = js_roi(cases)
    for c, j in zip(cases, js):
        p = run_dict(c)
        for k in KEYS:
            a, b = p[k], j[k]
            if a is None or b is None:
                assert a is None and b is None, (k, c, a, b)
            else:
                assert abs(a - b) <= max(0.01, 1e-9 * abs(a)), (k, c, a, b)


def test_overpaying_exits_at_market_cap():
    """Overpaying must show up as a loss: above the income value, the exit cap is the market cap plus the spread."""
    base = dict(BASE, spaces=300, monthly_rate=200, transient_ticket=15, cap_rate=0.075, exit_cap_spread=0.0025, property_tax_rate=0.0)
    fair = run_dict(dict(base, price=None))["price"]
    rich = run_dict(dict(base, price=fair * 1.5))
    richer = run_dict(dict(base, price=fair * 3))
    assert abs(rich["exit_cap"] - 0.0775) < 1e-12 and abs(richer["exit_cap"] - 0.0775) < 1e-12
    assert abs(rich["exit_value"] - richer["exit_value"]) < 1e-6
    assert (richer["levered_irr"] or -1) < (rich["levered_irr"] or 1)


def test_cheap_price_does_not_re_rate():
    """Below the income value the exit holds the going-in cap, unless the user credits a below-market purchase."""
    base = dict(BASE, spaces=300, monthly_rate=200, transient_ticket=15, cap_rate=0.075, exit_cap_spread=0.0025, property_tax_rate=0.0)
    fair = run_dict(dict(base, price=None))["price"]
    cheap = run_dict(dict(base, price=fair * 0.5))
    assert abs(cheap["exit_cap"] - (cheap["going_in_cap"] + 0.0025)) < 1e-12 and cheap["going_in_cap"] > 0.075
    credited = run_dict(dict(base, price=fair * 0.5, exit_at_market=True))
    assert abs(credited["exit_cap"] - 0.0775) < 1e-12
    assert credited["levered_irr"] > cheap["levered_irr"]


def test_property_tax_on_income_value_when_rich():
    """A trophy price does not raise the tax base above the income value; a cheap price is the tax base."""
    base = dict(BASE, spaces=300, monthly_rate=200, transient_ticket=15, cap_rate=0.075, property_tax_rate=0.02)
    fair = run_dict(dict(base, price=None))
    rich = run_dict(dict(base, price=fair["price"] * 4))
    cheap = run_dict(dict(base, price=fair["price"] * 0.5))
    assert abs(rich["property_tax_y1"] - fair["property_tax_y1"]) < 1e-6
    assert abs(rich["noi_y1"] - fair["noi_y1"]) < 1e-6
    assert abs(cheap["property_tax_y1"] - 0.02 * fair["price"] * 0.5) < 1e-6
    assert abs(fair["going_in_cap"] - 0.075) < 1e-12


def test_ground_rent_reduces_noi_and_value():
    base = dict(BASE, spaces=300, monthly_rate=200, transient_ticket=15, cap_rate=0.075, property_tax_rate=0.015)
    fee = run_dict(dict(base, price=None))
    lease = run_dict(dict(base, price=None, ground_rent=100_000))
    assert abs(lease["income_value"] - (fee["income_value"] - 100_000 / (0.075 + 0.015))) < 1e-6
    assert abs(lease["going_in_cap"] - 0.075) < 1e-12
    assert abs(lease["years"][1]["ground_rent"] - 100_000 * (1 + base["expense_growth"])) < 1e-6


def test_stated_noi_exits_at_stated_cap():
    r = run_from_noi(2_650_000, 223_350, dict(BASE))
    assert abs(r["noi_y1"] - 223_350) < 0.01
    assert abs(r["exit_cap"] - (223_350 / 2_650_000 + BASE["exit_cap_spread"])) < 1e-12
    r2 = run_from_noi(5_500_000, 300_000, dict(BASE, ground_rent=120_000))
    assert abs(r2["noi_y1"] - 300_000) < 0.01


def test_multiple_counts_negative_years_as_contributions():
    r = run_dict(dict(BASE, price=30_000_000, ltv=0.75))
    lev = [-r["equity"]] + [y["cf_levered"] for y in r["years"]]
    assert any(c < 0 for c in lev[1:-1])
    assert r["equity_multiple"] is None or r["equity_multiple"] >= 0


def test_dataclass_defaults_match_config():
    cfg = yaml.safe_load((ROOT / "config.yaml").read_text())["roi"]
    data = json.loads((ROOT / "site/data.json").read_text())["params"]["roi"]
    x = Inputs()
    for k in FIELDS & set(cfg):
        assert getattr(x, k) == cfg[k], k
        assert cfg[k] == data[k], k


def test_model_reproduces_stored_listing_returns():
    """Every modeled and stated return shipped in site/data.json comes back from this model unchanged."""
    data = json.loads((ROOT / "site/data.json").read_text())
    checked = 0
    for item in data["listings"]:
        if not item.get("roi") or not item.get("d"):
            continue
        d = dict(item["d"])
        if item.get("price"):
            d["price"] = item["price"]
        if item.get("spaces"):
            d["spaces"] = item["spaces"]
        out = run_dict(d)
        for k in ("levered_irr", "going_in_cap", "noi_y1", "price"):
            a, b = item["roi"].get(k), out.get(k)
            assert (a is None) == (b is None) and (a is None or abs(a - b) <= 1e-6 * max(1, abs(a))), (item["id"], k, a, b)
        if item.get("roi_stated") and item.get("price") and item.get("noi_stated"):
            st = run_from_noi(item["price"], item["noi_stated"], d)
            a, b = item["roi_stated"].get("levered_irr"), st.get("levered_irr")
            assert (a is None) == (b is None) and (a is None or abs(a - b) <= 1e-9), (item["id"], a, b)
        checked += 1
    assert checked >= 15


def test_page_rebuilds_from_sources():
    """site/index.html is template.html with views.js and data.json put back in, nothing else."""
    from src.site.build import body_html, standalone
    body = body_html()
    assert "__DATA__" not in body
    assert standalone(body) == (ROOT / "site/index.html").read_text(encoding="utf-8")
