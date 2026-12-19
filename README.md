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

## Not in This Repo

The data pipeline that produced `site/data.json` (Overture ingest, universe build, sizing, classification, scoring, listing match, checks and export) was lost before it reached GitHub. `docs/RECOVERY.md` says what was recovered, what was not and what a rebuild takes.
