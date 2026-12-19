# Limitations

The universe is as complete as the map. 3 of Arkview's 6 garages are drawn in OpenStreetMap as structures (Prince, Central Station, Times Square are not), spaces are estimated for 81% of ranked garages, and listings come from public pages, so off-market garages, which are most garage trades, never appear. Treat the ranking as a map of where Arkview-like garages are, and the ROI as a two-minute first pass.

## Garages Missing From the Map

**What:** A garage that OpenStreetMap has not drawn, or drew without a parking tag, is not in the universe. 3 of Arkview's 6 garages are not drawn as structures (Prince, Central Station, Times Square). Underground garages under towers are the weakest category.

**Done:** Three Overture layers are merged (OpenStreetMap parking features, parking building footprints, parking garage business listings), and underground garages known only by their entrances are kept.

**What would improve it:** Parcel land-use codes for parking structures from a parcel provider (Regrid, ATTOM) or Arkview's existing CoStar or Reonomy access would close most of the gap; a run against Arkview's deal pipeline would measure what is still missing.

## Spaces Are Estimated for Most Garages

**What:** Only 5% of ranked garages carry a capacity tag. The rest are estimated with a median holdout error of 20.5% when the level count is known, and 10,793 (52%) use a default level count, where the median error is 30.9%. One Dallas Center is estimated at 406 spaces against 956.

**Done:** The gross area per space is fitted separately for each source of the level count, and the holdout error is reported. Every card says whether its space count is tagged or estimated.

**What would improve it:** Assessor records (gross building area, year built) for the target metros, operator listings with posted space counts, and ICON's facility data.

## Ownership Is Inferred From Names and Tags

**What:** Who owns a garage is not in the map data. 60% of ranked garages are unclassified structures, and some of them are captive garages inside office or medical campuses that cannot be bought on their own.

**Done:** Rules on access tags, operators, fees and names, with the reason shown. Private and residential garages are excluded; municipal, hotel, retail and institutional garages sit in their own lanes. Named garages the rules could not place were read by a language model (1,872 sent, 956 relabelled at confidence 0.6 or more, the reason shown as the model's reading). A second model labelling 120 of them blind agreed on the class 82% of the time and on the lane 86%.

**What would improve it:** Owner of record from county parcel data would separate standalone garages from garages inside office, hotel and residential properties, and would surface owners facing a refinancing.

## Off-Market Deals Are Invisible

**What:** Most garage trades never reach a public listing. The monitor sees broker listings, auctions and public processes, which is a minority of the market.

**Done:** Broker pages, search-indexed listing pages, auction sites, city council agendas, procurement portals, REIT filings and distress coverage were swept by hand on 26 October 2026; every row carries its source and the exact text relied on.

**What would improve it:** Arkview's broker and special-servicer relationships, a LoopNet or Crexi data feed, and a weekly re-run of the sweep with new rows flagged by first-seen date.

## Rates Are Metro Estimates Scaled by Density

**What:** Facility-level posted rates are not public at scale. Each garage starts from its metro's CBD monthly and daily rates, which are analyst estimates, scaled down by how its job density compares with the metro core. The factor stops at a floor of 40% of the CBD rate, which flatters inner suburbs of the largest metros: Mount Vernon, NY and Windsor Terrace in Brooklyn get ~$230 a month. Garages whose demand comes from hotels or events rather than offices are understated: Central Station in Memphis posts $35 for 24 hours, aimed at hotel guests, while the model puts the location at ~$4 a day.

**Done:** The 75 metro estimates sit beside SpotHero's published city rates (64 metros, read 26 October 2026); 8 estimates were moved where SpotHero contradicted them. Parking taxes for 11 jurisdictions were read from city and state tax pages the same day. Metros outside the table take rates fitted on metro size across the 75 (monthly rate rising with metro jobs to the power 0.40, R2 0.52), clipped to the researched range; garages outside any metro use their county's jobs. The revenue level is calibrated to Mobile Infrastructure's reported revenue per space and tested against posted rates at Arkview's garages and the listings that state an NOI (Calibration tab).

**What would improve it:** ICON's rate cards and occupancy by facility, or an aggregator's posted rates under license, would replace the density scaling with observed prices.

## Sales Tax on Parking Is Not in the Default

**What:** City parking taxes and parking-specific state levies are modeled. General state sales tax on parking, where a state charges it (Texas, Tennessee, Florida, Minnesota and others), is not, so net revenue in those states is overstated by the local sales tax rate, ~6% to ~10%.

**Done:** Every modeled tax was read from the city's or state's own page on 26 October 2026, and the calculator's tax field takes any combined rate.

**What would improve it:** A state-by-state table of sales tax on parking from a tax data provider, or the taxes remitted in Arkview's own operating statements.

## The Revenue Model Is Simple

**What:** Two streams (monthly and transient) with one occupancy each. No events, validation income, seasonality, EV charging or advertising, and no ramp for a value-add plan: every listing starts stabilized, including the Louisville garage with 90 of 490 spaces leased, which is labeled as such.

**Done:** Every input is editable on the card, other income is a separate line, and two sensitivity grids show what moves the answer.

**What would improve it:** One P&L from each of Arkview's six garages would calibrate revenue per space against context, with a measured error, and would set real opex lines.

## Default Debt Makes Leverage Negative at Market Prices

**What:** The default loan (55% LTV at 7.25%, 25-year amortization) has a loan constant of 8.7%, above every tier's market cap (7.0% to 8.5%). At a market price, leverage therefore lowers the levered IRR below the unlevered one, and a levered return above the cap rate depends on buying below market or growing NOI.

**Done:** The calculator prints the loan constant beside the going-in cap and says when leverage lowers the return, and every debt term is editable.

**What would improve it:** Arkview's current lender quotes and structures (interest-only periods, floating rate with a cap, lower leverage) in place of the default.

## Place Data Carries Some Mislocated Entries

**What:** Overture's place listings feed the demand mix (20 of 100 points) and the nearest hotel, station and venue on each card. A few are mislocated or mislabeled: a listing named for a Manhattan hotel sits in downtown Houston, and an apartment rental in Dallas counts as a hotel.

**Done:** Charter, limo, party-bus, logistics and moving companies are dropped from transit, Masonic and fraternal lodges from hotels, and closed places from every layer.

**What would improve it:** A licensed place dataset, or STR's hotel census for the hotel layer, would remove most of the noise.

## Structural Condition Is Unknown

**What:** Concrete restoration is the largest hidden cost in a garage. Year built and condition are not in the map data.

**Done:** A capital reserve per space is charged every year and shown in the cash flow.

**What would improve it:** Assessor year built, building permits for restoration work, and condition assessments for shortlisted garages.

## Six Garages Are a Small Calibration Set

**What:** The profile rests on six garages in five metros. It describes what Arkview has bought, which may not be what it wants next.

**Done:** Leave-one-out percentiles (median 96) check that the profile is not driven by one garage, and the sale comps test checks that traded garages score high; both are shown beside a jobs-only baseline, which explains most of the result.

**What would improve it:** Arkview's deal pipeline (garages reviewed and passed on, with the reason) would let the weights be fitted on real decisions.

## Data Vintage

**What:** Overture 2026-10-21.0 reflects OpenStreetMap edits to about mid-October 2026. LODES jobs are 2023 and predate some office vacancy. Listings were swept on 26 October 2026 and age quickly.

**Done:** Each dataset's date is stated where it is used.

**What would improve it:** Monthly Overture refreshes and a weekly listing sweep keep the monitor current.

## Reviews and What Changed

Two independent reviews ran on 26 October 2026 against the 19:17 UTC build: a quant audit of the code and numbers and an Arkview associate's cold read of the top garages and the for-sale list. Neither reviewer saw the builder's notes. (The two review reports themselves were not recovered with the repo; see `docs/RECOVERY.md`.)

**Technical review (20 findings). The ROI arithmetic was confirmed correct** to under $0.0000001 against a hand recomputation of Logan Square and 404 random cases. What changed:

1. **Exit cap (high):** the exit no longer anchors to the model's own going-in cap. Every garage now exits at its tier's market cap plus the spread, so a garage bought too rich shows the loss; a listing with a stated NOI still exits at its stated cap plus the spread. Tests cover both. (The product review below then held the exit at the going-in cap where that is higher, so a cheap price cannot re-rate.)
2. **Rate defaults (high):** metros outside the 75 researched ones no longer take a flat $150 a month, which was richer than 51 of the 75. They take rates fitted on metro size across the 75 (monthly rate rising with metro jobs to the power ~0.40, R2 ~0.52), clipped to the researched range; garages outside any metro use their county's jobs and no density scaling. The location factor's exponent and floor remain assumptions, now labeled as such, and the posted rates at Arkview's garages and the listings that state an NOI test the level on the Calibration tab. The jobs-only location factor still understates hotel-driven garages (Central Station), which is stated where it applies.
3. **Live count (high):** "for sale now" counts only listings marked active. Unconfirmed rows, the two Mobile Infrastructure items (a company take-private and unnamed asset sales, now with no garage ROI), the Rochester sale with a buyer already selected, the Des Moines sale not open to bids (its figure labeled "Appraised") and the Hayward site with a June deadline are shown separately with the reason. The headline moved from 31 to 20.
4. **Carports (medium):** the prune stage now also drops unnamed, untagged above-ground footprints under 400 m2, which removed ~370 carports at one campus near Kingston, NY among others; 6,658 footprints are dropped in all (3,024 in Reno). Universe 25,553; ranked 20,727 (20,636 once 86 duplicates were counted once).
5. **Unpriced garages (medium):** where there is no price, the calculator says the going-in cap, DSCR and debt yield follow from the tier cap, and the Ranked view sorts by modeled NOI per space instead of IRR.
6. **Validation (medium):** every percentile now sits beside a jobs-only baseline (comps: 97 against 92; Arkview's garages: 96 against 94), the comp match allows one comp per garage and records the distance in metres, and the site's claim was reworded: traded garages sit in dense downtowns, and the score adds a few points over density alone.
7. **Listing matches (medium):** beyond 40 m a listing attaches to a structure only with a shared name word, the same house number, or (within 80 m) a space count within a factor of 1.5. The Ardmore, 225 Rector Place and 218 4th Street rows no longer borrow a neighbour's score; unmatched cards show the distance to the nearest structure.
8. **Size error (medium):** the error with the default level count is now reported (median 31%, 38% within 25%), beside the 20% for garages whose levels are known.
9. **Mobile Infrastructure (medium):** called a calibration, not a check, since the ticket factor is fitted to it. With the place-name fix a seventh garage (Bricktown, Oklahoma City) now matches, which moved the factor from 1.25 to 1.40: the sensitivity is part of the result. The independent test is the listings that state an NOI.
10. **Python and JavaScript defaults (medium):** every garage's and listing's defaults are now computed once in Python and shipped in the page, so the calculator opens on exactly the model's numbers; a garage of unknown size says that 300 spaces are assumed.
11. **Owner labels (medium):** a second model labelled 120 of the relabelled garages blind and agreed on the class 82% of the time and on the lane 86%. The README listed every stage in order.
12. **Classification (low):** "terminal" counts as an airport only within 3 km of one; generic operator phrases ("city parking", "park 1", "towne") were dropped; numbered decks count as university only near a university; "Residence Inn" is a hotel; "Baptist" or "Methodist" alone no longer means a hospital.
13. **Smaller items:** non-metro garages use county jobs for metro scale; Arkview's garages carry their state, so the posted-rate check applies the right parking tax; place names keep "City" (Kansas City, Jersey City, Salt Lake City now find their own tax rates); the equity multiple counts negative years as contributions; the hold period is a whole number of at least one year; the model's built-in defaults match config.yaml and a test enforces it; garage percentiles break ties by closeness to Arkview's median garage; the replacement cost lives in config.yaml and is labeled above-grade.

**Not changed:** the US filter still drops ~7 waterfront garages outside the generalized state outlines, and point attachment in the universe build still measures in unscaled degrees (25 m becomes ~19 m east-west at 40 degrees north); both would need a full rebuild and move a handful of garages. Chicago's parking tax blends the state's 6% and 9% excise at the default mix and leaves out Cook County's flat per-vehicle tax.

**Product review (associate cold read). The reviewer judged 11 of the top 40 credible and the ROI unsafe to forward,** and found the seller programs worth more than the ranking. What changed:

1. **ROI numbers safe to forward (high):**
   - Rows that are sold or closed to bids carry no return. High Falls (PUB-003) and 9th and Locust (PUB-005) instead show the agreed or appraised price as a share of the model's value (34% and 65%), which reads as evidence that the model overstates those garages.
   - The exit holds the higher of the tier's market cap and the going-in cap, so a cheap ask no longer manufactures a re-rating; a box in the calculator credits a below-market purchase when the user believes in one. 80 Park Ave (P004) moves from 19.6% to 11.8% and 199 Jefferson (P028) from 16.6% to 10.0%.
   - A price check sets every ask against the model's value at the tier cap. Under two-thirds of it, the card withholds the IRR and shows the gap (66 Fleetwood Ave at 56%, 225 Rector Place at 60%); above 1.5 times, it says the price rests on income or uses the model does not see (64 Golden Gate Ave at 1.9x, 218 4th St at 2.0x).
   - Property tax applies to the price but to no more than the income value, as an assessor would value the garage, so a trophy ask no longer erases NOI: King Kalakaua's modeled NOI moves from ~$69K to ~$363K, 36% of the stated $1.0M.
   - The stated NOI leads wherever a listing has one (P008, P019), and P018 shows its value at the stated NOI. Leaseholds (P001, P006, P009) show NOI before ground rent and no IRR until the rent is entered in a new calculator field; the Louisville garage with 90 of 490 spaces leased (P022) is labeled stabilized.
   - Found in testing: a listing matched to a mapped structure opened its calculator on the structure's defaults, which dropped Gaviidae's automated opex (calculator 0.7% against the card's 8.0%). Calculators now open on the listing's own defaults and on the exact model inputs, and the page's IRR matches the Python model on every priced listing.
2. **Top 40 (high):** Arkview's own garages are hidden from the Ranked list by default. Garages whose website belongs to a city or parking authority (the two Miami Parking Authority garages) move to the public lane. A towing, booting, storage or rental business next to a structure no longer counts as evidence of a garage. Garages the model reading places in an office tower, hospital, church or apartment building move to that lane, 86 same-name structures within 100 m are counted once, and a garage matching a recent sale is tagged "traded". The top 40 is now named commercial garages in 12 downtowns; no second reader has re-graded it.
3. **Score saturation (medium):** the weights are unchanged. 87 garages tie at 100, ordered by closeness to the nearest of Arkview's six (each card names it), which spreads the top of the list across metros. The site says density carries most of the signal.
4. **Seller situation (high, partly addressed):** a Seller Programs panel on the For Sale tab lists InterPark (seller of Logan Square, three Chicago garages to Clermont, Gaviidae on the market, Mar-Ten likely; 60 garages linked by name, operator, brand or website) and Mobile Infrastructure (7 of its 17 garages; asset rotation and a take-private bid). Those garages carry a chip in the Ranked list and on their cards. Hotel garages now earn 8 of 10 lane points, and the comps test counts investor trades only.
5. **Card data (low):** Masonic and fraternal lodges no longer count as hotels, and charter, limo, party-bus and logistics firms no longer count as transit. Mislocated Overture places (a Manhattan hotel name in downtown Houston) are listed as a limit, along with the default debt's negative leverage and the location factor's floor.

**Not changed:** owner of record, last sale and recorded debt from parcel and recorder data (Regrid, ATTOM or Arkview's CoStar), an ownability gate on parcel land use, size, metro and structure as filters instead of points, weights fitted to Arkview's reviewed-and-passed pipeline, assessed values (the income value stands in), and vacancy at 64 Golden Gate Ave.
