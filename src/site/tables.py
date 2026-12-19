"""Write the screener's data as plain tables, from the export the page runs on.

    python -m src.site.tables

Reads site/data.json and writes data/*.csv: every ranked garage with its scores and ROI defaults, the
for-sale opportunities with their returns, Arkview's six garages, the sale comps, the metro table (rates,
parking taxes, SpotHero cross-checks), the revenue checks and the sources behind every ROI default.
"""
from __future__ import annotations

import csv
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[2]
DATA = ROOT / "data"
RATE_SRC = ["researched metro rate", "fitted on metro size", "outside a metro (county jobs)"]
SELLER = ["", "InterPark-linked", "Mobile Infrastructure"]
POINTS = ["pts_size", "pts_density", "pts_demand_mix", "pts_metro", "pts_structure", "pts_lane"]


def write(path: pathlib.Path, rows: list[dict], cols: list[str] | None = None) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    cols = cols or list(dict.fromkeys(k for r in rows for k in r))
    with open(path, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=cols, extrasaction="ignore")
        w.writeheader()
        for r in rows:
            w.writerow({k: ("; ".join(map(str, v)) if isinstance(v, list) else v) for k, v in r.items()})


def garages(D: dict) -> list[dict]:
    G, dx = D["g"], D["dicts"]
    out = []
    for i in range(len(G["id"])):
        def dec(key, table):
            v = G[key][i]
            return table[v] if v is not None and 0 <= v < len(table) else ""
        row = {
            "garage_id": G["id"][i], "name": G["n"][i] or "", "city": dec("c", dx["cities"]), "state": G["st"][i],
            "metro": dec("m", dx["metros"]), "lat": G["la"][i], "lon": G["lo"][i],
            "spaces_est": G["sp"][i], "spaces_source": dec("ss", dx["spaceSrc"]), "levels": G["lv"][i],
            "levels_source": dec("ls", dx["levelSrc"]), "footprint_m2": G["fp"][i], "structure": dec("ty", dx["types"]),
            "lane": dec("ln", dx["lanes"]), "use_class": dec("uc", dx["uses"]), "use_reason": dec("ur", dx["reasons"]),
            "operator": G["op"][i] or "", "access": G["ac"][i] or "", "fee": G["fe"][i] or "", "website": G["web"][i] or "",
            "jobs_800m": G["j8"][i], "office_jobs_800m": G["o8"][i], "hotel_jobs_800m": G["hj8"][i], "hotels_800m": G["h8"][i],
            "transit_800m": G["t8"][i], "venues_800m": G["v8"][i], "civic_800m": G["cv8"][i],
            "nearest_hotel": G["nh"][i] or "", "nearest_transit": G["nt"][i] or "", "nearest_venue": G["nv"][i] or "",
            "garages_400m": G["g4"][i], "spaces_400m": G["s4"][i],
            "fit": G["fit"][i], "fit_percentile": D["pctRank"][i],
        }
        for k, p in zip(POINTS, G["ps"][i] or [None] * 6):
            row[k] = p
        row.update({
            "most_like_arkview": dec("ml", dx["arkNames"]), "arkview_owned": "yes" if G["ao"][i] else "",
            "traded": G["tr"][i] or "", "seller_program": SELLER[G["sl"][i] or 0],
            "monthly_rate": G["mr"][i], "transient_ticket": G["tk"][i], "rate_source": RATE_SRC[G["rs"][i] or 0],
            "loc_factor": G["lf"][i], "parking_tax": G["tx"][i], "property_tax_rate": G["pt"][i],
            "market_cap_rate": G["cr"][i], "opex_pct": G["ox"][i],
        })
        out.append(row)
    return out


def listings(D: dict) -> list[dict]:
    rows = []
    for l in D["listings"]:
        r, rs = l.get("roi") or {}, l.get("roi_stated") or {}
        rows.append({
            "id": l["id"], "name": l.get("name"), "address": l.get("address"), "city": l.get("city"), "state": l.get("state"),
            "zip": l.get("zip"), "availability": l.get("availability"), "availability_note": l.get("avail_note"),
            "live": l.get("live"), "item_type": l.get("item_type"), "sale_type": l.get("sale_type"), "condo": l.get("condo"),
            "price": l.get("price"), "price_label": l.get("price_label"), "spaces": l.get("spaces"),
            "stated_noi": l.get("noi_stated"), "stated_cap": l.get("cap_rate"), "terms": l.get("terms"),
            "broker": l.get("broker"), "owner": l.get("owner"), "owner_type": l.get("owner_type"), "mbe": l.get("mbe"),
            "first_seen": l.get("seen"), "sweep": l.get("sweep"), "url": l.get("url"), "evidence": l.get("evidence"),
            "garage_id": l.get("garage_id"), "match_dist_m": l.get("match_dist_m"), "nearest_m": l.get("nearest_m"),
            "matched_unranked": l.get("matched_excluded"), "fit": l.get("fit"), "loc_factor": l.get("loc_factor"),
            "modeled_noi_y1": r.get("noi_y1"), "modeled_going_in_cap": r.get("going_in_cap"),
            "modeled_levered_irr": r.get("levered_irr"), "modeled_exit_cap": r.get("exit_cap"),
            "value_at_tier_cap": l.get("value_at_cap") or l.get("model_value"), "price_to_modeled_value": l.get("price_to_value"),
            "price_flag": l.get("price_flag"), "stated_levered_irr": rs.get("levered_irr"), "stated_going_in_cap": rs.get("going_in_cap"),
            "value_at_stated_noi": l.get("value_at_stated"), "roi_mode": l.get("roi_mode") or ("stated_only" if l.get("stated_only") else ""),
            "no_return_reason": l.get("roi_na"), "structure_note": l.get("structure_note"),
        })
    return rows


def metros(D: dict) -> list[dict]:
    rows = []
    for m in D["metros"]:
        rows.append({
            "cbsa": m.get("cbsa"), "metro": m.get("name"), "tier": m.get("tier"), "ranked_garages": m.get("garages"),
            "ranked_spaces": m.get("spaces"), "top_fit": m.get("top_fit"), "core_jobs_800m": m.get("core_jobs_800"),
            "cbd_monthly": m.get("cbd_monthly"), "cbd_daily": m.get("cbd_daily"), "rate_source": m.get("rate_src"),
            "rate_url": m.get("rate_url"), "rate_note": m.get("rate_note"), "city_parking_tax": m.get("city_tax"),
            "parking_taxes": "; ".join(f"{t.get('label', '')} ({t.get('url') or 'no link'})" if isinstance(t, dict) else str(t) for t in (m.get("taxes") or [])),
            "spothero_url": m.get("sh_url"), "spothero_commuter": m.get("sh_commuter"), "spothero_monthly_avg": m.get("sh_monthly"),
            "spothero_featured_monthly": m.get("sh_feat"), "for_sale": m.get("forsale"),
        })
    return rows


def main():
    D = json.loads((ROOT / "site/data.json").read_text(encoding="utf-8"))
    write(DATA / "garages_ranked.csv", garages(D))
    write(DATA / "listings.csv", listings(D))
    write(DATA / "arkview_garages.csv", D["arkview"])
    write(DATA / "sale_comps.csv", D["comps"])
    write(DATA / "metros.csv", metros(D))
    write(DATA / "roi_sources.csv", D["params"]["sources"])
    write(DATA / "checks/posted_rates.csv", D["checks"]["posted"]["rows"])
    write(DATA / "checks/mobile_infrastructure.csv", D["checks"]["mic"]["rows"])
    write(DATA / "checks/stated_noi.csv", D["checks"]["stated_noi"])
    write(DATA / "leave_one_out.csv", D["profile"]["leave_one_out"])
    sellers = [dict(sl, garages=[D["g"]["id"][k] for k in sl["garages"]]) for sl in D["sellers"]]
    (DATA / "sellers.json").write_text(json.dumps(sellers, indent=1), encoding="utf-8")
    print("wrote", ", ".join(sorted(str(p.relative_to(ROOT)) for p in DATA.rglob("*") if p.is_file())))


if __name__ == "__main__":
    main()
