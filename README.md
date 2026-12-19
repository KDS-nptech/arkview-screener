# Arkview Garage Screener

Every structured parking garage in the US (~25,500 from Overture Maps and OpenStreetMap), sized, placed in its walking-distance market and scored on how closely it resembles the six garages Arkview Capital owns, with the garages for sale on top and a rough acquisition ROI for any of them. Public data only, built 26 October 2026. Independent work, not affiliated with or endorsed by Arkview Capital.

## Open the Screener

`site/index.html` is the whole screener: one 6.6 MB file with the data inside. Double-click it, or serve the folder and open http://localhost:8000:

```bash
cd site && python3 -m http.server 8000
```

It loads d3 and Google Fonts from public CDNs. Views: Overview, For Sale (with seller programs), Ranked, Map, ROI, Markets, Calibration, Methods, Refine; every garage and listing has its own card with a prefilled calculator. To host it, upload `site/` to any static host (Netlify Drop, Cloudflare Pages, or GitHub Pages from this repo). The page carries a noindex tag and `site/robots.txt` keeps it out of search results; delete both to make it findable.

## The Numbers (26 October 2026 Build)

- 25,553 structured facilities in the 50 states and DC; 20,636 ranked once private and residential garages are excluded, in four lanes: core 15,465, anchored 2,153, institutional 1,628, public 1,390.
- 34 opportunities: 20 for sale now, 6 unconfirmed, 5 public processes, 3 sold or withdrawn.
- Arkview's six garages, each scored against the other five, land at the 94th to 99th percentile, except Central Station at the 75th; jobs within 800 m alone puts them at a median ~94th against ~96.5th for the full score.
- The ROI defaults are sourced on the ROI tab and in `data/roi_sources.csv`; the method is in `docs/methodology.md` and the limits, with both independent reviews and what changed, in `docs/limitations.md`.

## Repo

| Path | What it is |
|---|---|
| `site/index.html`, `site/data.json` | The screener and the data it runs on |
| `src/site/template.html`, `src/site/views.js` | The page: layout, styles, calculator, map, ranking and cards |
| `src/site/build.py` | Rebuilds `site/index.html` from the template, the views and `site/data.json` |
| `src/roi/model.py` | The ROI model in Python: the same arithmetic as the page's calculator |
| `src/site/tables.py` | Writes `data/*.csv` from `site/data.json` |
| `src/site/docs.py` | Writes the method, limits, calibration and refine docs from `site/data.json` |
| `data/garages_ranked.csv` | 20,636 garages with size, market, lane, fit and its six components, ROI defaults, seller links |
| `data/listings.csv` | The 34 opportunities with availability, stated and modeled returns, price checks and notes |
| `data/arkview_garages.csv`, `data/leave_one_out.csv` | Arkview's six garages as measured, and the leave-one-out check |
| `data/sale_comps.csv`, `data/metros.csv`, `data/roi_sources.csv` | Comps, metro rates and parking taxes with sources, and the source of every default |
| `data/checks/`, `data/sellers.json` | Posted-rate, Mobile Infrastructure and stated-NOI checks; the seller programs |
| `data/inputs/availability_overrides.csv` | The judgment calls on each listing (sold, closed to bids, leasehold, value-add) |
| `docs/` | Methodology, limitations and reviews, calibration, refine, demo script, Arkview profile, recovery note |
| `config.yaml` | Every default |
| `tests/` | Parity with the page (needs Node), the model's rules, and a check that the model reproduces every return in the data |

```bash
pip install -r requirements.txt
python -m src.site.build      # site/index.html from the template, views and data
python -m src.site.tables     # data/*.csv
python -m src.site.docs       # docs/methodology.md, limitations.md, calibration.md, refine.md
pytest tests -q
```

## Original Pipeline (Code Not Recoverable)

The code that produced `site/data.json` could not be recovered. It was written and run on 26 October 2026 in a temporary cloud workspace and committed there, but never pushed: this repo was public at the time, and the push waited on it going private. That workspace was later reset, which deleted the code, its git history, and the raw and hand-built input files. Everything the pipeline produced survives in `site/data.json` and `data/`, so the screener and every number on it are intact; what is gone is the ability to regenerate them.

The original run, in order:

1. **Ingest** (`python -m src.ingest.overture all`): read Overture Maps release 2026-10-21.0 from its public S3 bucket with DuckDB (anonymously, with AWS keys unset): parking features with their OpenStreetMap tags, building footprints classed as parking, places categorized as parking garages, and demand places (hotels, transit, venues, civic) for the US.
2. **Geography** (`scripts/download_geo.sh`, then `python -m src.geo.blocks`): Census TIGER 2024 boundaries and LODES 2023 workplace jobs, built into a national block table with jobs by type and block centroids.
3. **Universe** (`python -m src.universe.build`): one row per structured facility. Kept features tagged multi-storey, underground, rooftop or deck, building=parking footprints, and untagged parking with a non-residential building tag or two or more levels; dropped carports, surface lots, street-side parking and garage boxes. Merged footprints overlapping 30% of the smaller one, attached points within 25 m, grouped underground entrances within 60 m, and kept the 50 states and DC.
4. **Enrich** (`python -m src.universe.enrich`): levels (OpenStreetMap tag, building floors, height capped at 8 levels, or a median default), spaces (capacity tag, else footprint times levels at a fitted ~32 m2 per space, with a holdout error test), state, county, city and metro, jobs and places within 400 m and 800 m, and nearby garage supply. Charter, limo and logistics firms were dropped from transit, and Masonic and fraternal lodges from hotels.
5. **Classify** (`python -m src.universe.classify`): use class and lane from names, operators, brands, websites and nearby places (commercial operator or fee, city or parking-authority websites, hotel, retail, hospital, university, airports within 3 km of a terminal, religious, residential, private access). Lanes: core, public, anchored, institutional; private and residential excluded.
6. **Owner labels** (`python -m src.universe.llm_owner`): a language model read the 1,872 named garages the rules could not place and relabelled 956, with fixed overrides by reason (office tower, church, apartment, hospital, university, hotel). A second model labelled 120 of them blind and agreed on the class 82% of the time and on the lane 86%. API keys lived outside the repo and were never committed.
7. **Prune** (`python -m src.universe.prune`): dropped 6,658 unnamed, untagged footprints under 400 m2 (3,024 of them in Reno), counted 86 same-name structures within 100 m once, and recomputed nearby supply.
8. **Rates and taxes** (`python -m src.roi.merge_rates`): merged the metro CBD rate estimates for 75 metros with SpotHero's published city rates (8 estimates moved), parking taxes verified on official pages for 11 jurisdictions, and property tax rates by city (Lincoln Institute 2025).
9. **Fit** (`python -m src.score.fit`): the 0 to 100 score on resemblance to Arkview's six garages (size 20, density 30, demand mix 20, metro 10, structure 10, lane 10), thresholds from the six garages' measured values, ties broken by closeness to the nearest one, and the leave-one-out check against a jobs-only baseline.
10. **Listings** (`python -m src.listings.match`): geocoded the hand-built for-sale sweep (Census geocoder, Photon fallback) and matched each row to a structure within 40 m, or within 120 m when a name word, house number or space count agreed.
11. **Validation** (`python -m src.score.validate`): placed the sale comps in the ranking, investor trades only and one comp per garage, beside a jobs-only baseline.
12. **Revenue checks** (`python -m src.roi.mic_check`, `python -m src.roi.posted_check`, `python -m src.qa.capacity_default_error`): fitted the transient ticket factor (1.40) to Mobile Infrastructure's reported revenue per space on 7 of its 17 garages, compared posted rates at Arkview's garages with the model's day rate, and measured the size error where levels are a default (~31%).
13. **Site** (`python -m src.site.fill_content && python -m src.site.export && python -m src.site.build`): filled the page text with computed figures, exported `site/data.json` (per-garage and per-listing ROI defaults computed in Python, price checks, seller programs) and built the page.
14. **Checks** (`pytest tests -q`, `python -m src.site.docs`, `python scripts/screenshots.py`, `python -m src.qa.review_pack`): the page-versus-model parity tests, the docs, screenshots in light, dark and phone layouts, and the pack the two independent reviewers worked from.

The hand-built inputs were lost with the code: the two listing sweeps and their prompts, the calibration files (Arkview's garages, sale comps, metro rate estimates, SpotHero rates, verified parking taxes, posted rates at Arkview's garages) and the review reports. Their contents survive in `data/` as the tables above. `docs/RECOVERY.md` records how this repo was rebuilt.
