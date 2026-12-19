# Recovery Note (19 December 2026)

The screener was built on 26 October 2026 in a cloud workspace. Its code was committed there but never pushed, because this repo was public and the push waited on it going private. During the break that workspace was reset, and with it the local git history, the pipeline code and the raw and interim data. This repo was rebuilt from what survived.

## Recovered

- **The screener, exact:** the published page (the private claude.ai artifact, build of 26 October 2026 20:13 UTC) was split back into `src/site/template.html`, `src/site/views.js` and `site/data.json`. `python -m src.site.build` puts them back together byte for byte, and a test checks it.
- **The ROI model, rebuilt and verified:** `src/roi/model.py` was rewritten from the page's calculator, which mirrored the original Python model. It reproduces every modeled and stated return stored in the data exactly, and agrees with the page to the cent on nine cases, including a cheap price, a trophy price and a leasehold.
- **Configuration, exact values:** `config.yaml` carries the values the page shipped under `params.roi`, plus the universe and fit settings.
- **Data tables:** `python -m src.site.tables` decodes the page's data into CSVs: every ranked garage with its scores and ROI defaults, every opportunity with its returns and notes, Arkview's garages, the sale comps, the metro rates and parking taxes, and the revenue checks.
- **Docs:** methodology, limitations, calibration and refine are generated from the text the page shows (`python -m src.site.docs`). The review record, demo script, listing overrides and Arkview profile were restored from the session record.

## Not recovered

- **The pipeline code:** Overture ingest (DuckDB on the public S3 release), LODES and TIGER geography, the universe build (footprint merge, point attachment, US filter), sizing (capacity fit and levels), the walking-distance market (jobs and places within 400 m and 800 m), classification and lanes (rules, model-read owner labels and their blind check), pruning and duplicates, the fit score and leave-one-out check, listing geocoding and matching, the comp validation, the Mobile Infrastructure, posted-rate and stated-NOI checks, the defaults module (rate fit and location factor), content fill and export.
- **Inputs and records:** raw and interim data (Overture extracts, jobs by block), the sweep prompts and raw sweep files, the two review reports, the project state, research-log and open-questions files, and the research files other than the Arkview profile.

## Rebuilding the pipeline

Every stage is described in `docs/methodology.md`, with its parameters in `config.yaml`. The original order was: ingest, geography, universe build, enrich, classify, owner labels, prune, rates merge, fit, listing match, validate, revenue checks, size check, content fill, export, build. A rebuild would run on a newer Overture release and move the numbers somewhat, so `site/data.json` stays the reference until then.
