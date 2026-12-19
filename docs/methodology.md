# Methodology

The universe is every structured parking feature in Overture Maps, which carries OpenStreetMap's parking tags, building footprints and business listings. Each stage below says what it read, what it kept and what it could not see.

## Universe

Three Overture Maps layers (release 2026-10-21.0) are read for the 50 states and DC: base infrastructure parking features with their OpenStreetMap tags, building footprints classed as parking, and business listings categorized as parking garages.

A feature counts as structured parking when OpenStreetMap tags it multi-storey, underground, rooftop or deck, when it is a building=parking footprint, or when an untagged parking area carries a non-residential building tag or two or more levels. Carports, surface lots, street-side parking and garage boxes are dropped.

Footprints that overlap by 30% of the smaller one are merged into one facility. Points within 25 m attach to a footprint. Underground garages known only by their entrances become one facility per cluster of entrances within 60 m.

## Size

Spaces come from the OpenStreetMap capacity tag where one exists (1,133 ranked garages). Elsewhere spaces are footprint times levels divided by gross area per space (16,762 garages); 2,741 have no footprint and stay unknown. Gross area per space is fitted on 789 tagged multi-storey garages: 31.7 m2 (~341 SF) when levels are tagged and 29.1 m2 when levels come from building height. On the half held out, the median error is 20.5%, 58.2% land within 25% and 84.1% within 50%. Levels default to the median for the garage's type for 10,793 ranked garages; replaying that default on the tagged garages gives a median error of 30.9%, with 38.7% within 25%.

## Use and Lanes

Each facility is classed from its tags, its name, its operator and the business listing attached to it: private, residential, airport, hospital, university, municipal, hotel or casino, retail, commercial, or unclassified. The first matching rule wins and the reason is shown on every garage card.

Of 25,553 US facilities, 4,917 are private or residential and excluded. The rest are ranked in four lanes: core 15,465 (commercial operator, fee, or an unclassified structure), public 1,390 (municipal and transit, including garages whose website belongs to a city or authority, where Arkview's MBE certification can count in an RFP), anchored 2,153 (hotel, casino and retail garages, often condo units), and institutional 1,628 (hospital, university, airport, religious owner). A towing, valet, storage or rental business listed next to a structure is not taken as evidence of a commercial garage, and two structures within 100 m with the same listing or a near-identical name are counted once. 12,338 core garages carry no name or tag that says who runs them.

## Walking-Distance Market

Jobs come from the Census LODES 2023 workplace file at block level (Michigan 2021 and Alaska 2016, the latest each state has published). Office jobs are information, finance, real estate, professional services, management and public administration. Hotels, transit stations, courthouses, civic buildings, venues, hospitals and universities come from Overture places with confidence of 0.5 or more.

Everything is counted within 400 m and 800 m of the garage. Metro scale is total jobs in the garage's metro area.

## Arkview Fit

100 points: size 20 (inside Arkview's 100 to 956 space band, with tolerance to ~1,100), downtown density 30 (jobs within 800 m on a log scale from half Arkview's lowest to Arkview's median), demand mix 20 (hotels, transit stations, venues and civic buildings, and office jobs, each against Arkview's median), metro scale 10, structure 10 (freestanding multi-storey highest, entrance-only lowest) and lane 10 (commercial operator or fee 10, unclassified structure 7, hotel garage 8 because two of Arkview's six sit under or beside a hotel, municipal 6, retail 4, institutional 2). Thresholds are Arkview's own measured values, and the ROI is never blended in. Many downtown garages reach the cap of 100; ties are ordered by closeness to the nearest of Arkview's six garages on size, jobs, hotels, transit and office jobs, and each card names that garage. Arkview's own garages are hidden from the Ranked list by default, and garages that match a recent sale carry a 'traded' tag.

## For Sale Monitor

Private listings and public opportunities were swept by hand on 26 October 2026 with search queries across 70 metros, listing platforms, broker sites, auctions, council agendas, procurement portals and REIT filings, then geocoded (Census geocoder, Photon fallback) and matched to a mapped structure within 40 m, or within 120 m when a second sign agrees (a shared name word, the same house number, or within 80 m a space count within a factor of 1.5). Every row keeps its URL, status and the exact text relied on. A refresh re-runs the sweep and flags rows by first-seen date.

## ROI

Revenue is monthly contracts plus transient tickets, divided by one plus the parking tax. Operating expenses are a share of revenue, a leasehold's ground rent is its own line when known, and a capital reserve per space sits below NOI. Property tax is a rate on the price, but on no more than the income value (NOI before tax over the market cap plus the tax rate, the way assessors value income property), so a trophy price does not erase NOI. Price is the asking price, or the income value where there is none. Debt amortizes at a fixed rate. Exit is forward NOI over the higher of the tier's market cap and the going-in cap, plus a spread, less selling costs: a garage bought too rich shows the loss, and a cheap price is not assumed to re-rate unless the user ticks the box that credits a below-market purchase.

Each priced listing is checked against the model's own value at the tier cap. Under two-thirds of that value, the card shows the gap instead of an IRR, because a gap that wide usually means the model misses condition, vacancy, a lease or a restriction; above 1.5 times, the card says the price rests on income or uses the model does not see. Where a listing states an NOI, the card leads with the return at that NOI. Leaseholds show NOI before ground rent until the rent is entered, and rows that are sold or closed to bids show no return.

The parking tax is the levy specific to parking where the garage sits: city parking taxes, the New York City and DC rates on parking with Manhattan's surcharge, the Illinois parking excise and Miami's surcharge. General state sales tax on parking is not in the default.

The site and the Python model run the same arithmetic, and tests check they agree to the cent on nine cases, including a cheap price, a trophy price and a leasehold.

## ROI Defaults

55% of spaces monthly at 90% paid, transient occupancy 55% over 330 days, opex 35% of revenue (25% automated), $150 reserve per space, 55% LTV at 7.25%, 25-year amortization, 2.5% growth, exit at the higher of the tier's market cap and the going-in cap plus 25 bps, 5-year hold.

| Input | Default | Source |
|---|---|---|
| CBD monthly and daily rates | By metro (Markets tab) | ~ analyst estimates for 75 metros, each shown beside SpotHero's published city rates (read 26 Oct 2026) and, for Arkview's metros, the posted rates at Arkview's own garages; eight estimates were moved where SpotHero contradicted them. The overall level is set by the Mobile Infrastructure check below (https://spothero.com/cities) |
| Location factor | (jobs within 800 m / metro core) ^ 0.35, floor 40% | Model assumption, not fitted: no garage-level rate data exists to fit it to. The core is the 90th percentile garage in the metro by jobs within 800 m. Posted rates at Arkview's garages test it on the Calibration tab; it understates hotel-driven garages outside the office core |
| Transient revenue per occupied space-day | 1.25x the CBD daily rate | Set so the model reproduces Mobile Infrastructure's 2025 same-location RevPAS of $199.36 a month on six of its garages found in the universe (modeled $2,397 vs reported $2,392 a space-year) (https://www.sec.gov/Archives/edgar/data/1847874/000143774926007063/beep20251231_10k.htm) |
| Monthly share, paid occupancy, transient occupancy, operating days | 55%, 90%, 55%, 330 | Assumptions; one P&L per Arkview garage would replace them |
| City parking tax | By city (Markets tab) | Read from each city's or state's tax page on 26 Oct 2026: Manhattan 18.375% and other NYC boroughs 10.375%, Chicago 23.25% plus the Illinois parking excise (~7% blended), San Francisco 25%, Los Angeles 10%, Oakland 20%, Pittsburgh 37.5%, Philadelphia 22.5%, DC 18%, Seattle 14.5%, Miami 15%. General state sales tax on parking (Texas, Tennessee, Florida, Minnesota and others) is not in the default (https://www.phila.gov/services/payments-assistance-taxes/business-taxes/parking-tax) |
| Operating expenses | 35% of revenue (25% automated) | Mobile Infrastructure FY2025: property operating expense 21% of revenue for a mostly self-park portfolio; attended 24-hour downtown garages run higher. A Michigan city study puts the median annual operating cost at $783 per space (https://www.saugatuckcity.com/uploads/1/3/3/9/133977444/cost_to_build_and_operate_a_parking_structure_in_saugatuck_summary.pdf) |
| Property tax | City commercial effective rate, on the price but no more than the income value | Lincoln Institute and MCFE, 50-State Property Tax Comparison Study for taxes paid in 2025, Appendix Tables 3a and 3b, $25M commercial property (https://www.lincolninst.edu/publications/other/50-state-property-tax-comparison-study-2025/) |
| Capital reserve | $150 per space per year | ~0.45% of WGI's 2026 median garage construction cost of $33,300 per space; restoration needs are a separate diligence item (https://publications.wginc.com/) |
| Market cap rate | 7.0% gateway, 7.25% major, 7.75% secondary, 8.5% other | Parking Professional (Oct 2025): downtown garages in recovered markets 6% to 8%, uncertain markets 7.5% to 10%; AirGarage (Apr 2026): 5% to 9%. It prices a garage with no asking price, caps the property tax base at the income value, and sets the exit (https://parkingprofessional.com/trends/parking-investment-trends/) |
| Debt | 55% LTV, 7.25%, 25-year amortization | 10-year Treasury 4.96% on 22 Oct 2026 and SOFR 3.92% on 23 Oct 2026 (FRED), plus a ~230 bp spread typical for a stabilized garage loan (https://fred.stlouisfed.org/series/DGS10) |
| Revenue and expense growth | 2.5% and 3.0% a year | Assumption; Mobile Infrastructure's same-location RevPAS fell 4.7% in 2025, so growth is held below inflation-plus |
| Exit and costs | Higher of tier cap and going-in cap + 25 bps, 2% selling, 2% acquisition, 5-year hold | Assumptions. Overpaying shows up as a loss; a price below the model's value is not assumed to re-rate to the market cap unless the calculator's box crediting a below-market purchase is ticked |
| Replacement cost reference | $33,300 per space | WGI 2026 Parking Structure Cost Outlook, national median for above-grade structures; underground garages cost more, so the percentage overstates their discount (https://publications.wginc.com/) |

Metros outside the 75 researched ones take rates fitted on metro size: monthly rate rising with metro jobs to the power 0.40 (R2 0.521), daily to the power 0.32 (R2 0.527), clipped to the researched range.
