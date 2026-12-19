// Views for the Garage Screener. Injected into template.html at __VIEWS__ by src/site/build.py.

// ---------- Overview
function overview() {
  const m = D.meta, top = topForSale(4);
  const v = el(`<section class="view">
    <div class="grid" style="gap:12px">
      <span class="eyebrow">US structured parking, screened for Arkview</span>
      <h1>${fmtInt(m.n_ranked)} garages screened against Arkview's six. ${fmtInt(m.n_forsale_live)} are for sale now.</h1>
      <p class="lead">Every multi-storey, underground and rooftop parking structure mapped in the US (${fmtInt(m.n_universe)} facilities from Overture Maps and OpenStreetMap), sized, placed in its walking-distance market, and scored on how closely it resembles the garages Arkview already owns in Flushing, Dallas, Memphis, Philadelphia, Midtown and San Diego. Listings found this week sit on top, each with a rough acquisition ROI you can change, with ${fmtInt(m.n_unconfirmed)} more whose status is unconfirmed and ${fmtInt(m.n_watch)} public processes to watch.</p>
    </div>
    <div class="kpis">
      <div class="kpi"><div class="v">${fmtInt(m.n_universe)}</div><div class="l">US structured parking facilities found</div></div>
      <div class="kpi"><div class="v">${fmtInt(m.n_ranked)}</div><div class="l">ranked (private and residential excluded)</div></div>
      <div class="kpi"><div class="v">~${fmtBig(m.spaces_ranked)}</div><div class="l">estimated spaces in ranked garages</div></div>
      <div class="kpi y"><div class="v">${fmtInt(m.n_forsale_live)}</div><div class="l">for sale now (${fmtInt(m.n_unconfirmed)} more unconfirmed, ${fmtInt(m.n_watch)} public processes)</div></div>
      <div class="kpi"><div class="v">${fmtInt(m.n_top_fit)}</div><div class="l">score 80 or more on Arkview fit</div></div>
    </div>
    <div class="two">
      <div class="grid" style="gap:12px">
        <div class="row between"><h2>Best Fits on the Market</h2><a href="#forsale" class="small">All opportunities</a></div>
        <div class="list" id="ovSale"></div>
      </div>
      <div class="grid" style="gap:12px">
        <div class="row between"><h2>Where They Are</h2><a href="#map" class="small">Open the map</a></div>
        <div class="mapbox small"><canvas id="ovMap" aria-label="Map of US garages"></canvas></div>
        <div class="legend" id="ovLegend"></div>
        <div class="note navy small"><b>How to read the score:</b> 100 points across size (20), downtown job density (30), demand mix of hotels, transit, venues and offices (20), metro scale (10), structure type (10) and how the garage is run (10). Each threshold is set by Arkview's own six garages, measured the same way. The ROI is kept separate and never blended into the score.</div>
      </div>
    </div>
    <div class="grid g3">
      <a class="card" href="#ranked" style="text-decoration:none;color:inherit"><span class="eyebrow">Screen</span><h3>Ranked Universe</h3><p class="small muted">Filter by state, metro, size and lane. Open any garage for its context, score and a prefilled ROI.</p></a>
      <a class="card" href="#roi" style="text-decoration:none;color:inherit"><span class="eyebrow">Underwrite</span><h3>ROI Calculator</h3><p class="small muted">Monthly and transient revenue, parking tax, opex, property tax, reserves, debt and exit. Levered IRR, multiple, DSCR and sensitivities.</p></a>
      <a class="card" href="#refine" style="text-decoration:none;color:inherit"><span class="eyebrow">Next</span><h3>Refine With Arkview's Data</h3><p class="small muted">What is public-data guesswork today and what one garage P&amp;L, a target-market list or ICON's rate data would fix.</p></a>
    </div>
    <div class="note small"><b>Honest headline:</b> ${esc(m.headline_limit)}</div>
  </section>`);
  app.appendChild(v);
  const box = $("#ovSale");
  top.forEach(k => box.appendChild(listingCard(k)));
  if (!top.length) box.appendChild(el(`<p class="muted">No live listings matched yet.</p>`));
  drawMap($("#ovMap"), { small: true, legendEl: $("#ovLegend") });
}

function irrText(r) {
  if (!r) return "n/a";
  if (r.levered_irr != null) return fmtPct(r.levered_irr);
  if (r.equity_multiple != null && r.equity_multiple < 1) return "below 0%";
  return "n/a";
}

function topForSale(n) {
  const live = D.listings.map((l, k) => k).filter(k => D.listings[k].live);
  live.sort((a, b) => (D.listings[b].fit ?? -1) - (D.listings[a].fit ?? -1));
  return live.slice(0, n);
}

// ---------- For Sale
function listingCard(k) {
  const l = D.listings[k], r = l.roi;
  const kind = l.sweep === "public" ? (l.item_type || "public") : (l.sale_type || "listing");
  const price = l.price ? fmtMoney(l.price) : "Unpriced";
  const avail = l.availability && l.availability !== "available" ? `<span class="chip">${esc(l.availability)}</span>` : "";
  const pps = l.price && l.spaces ? fmtMoney(l.price / l.spaces) + " per space" : "";
  const cap = l.cap_rate ? "stated cap " + fmtPct(l.cap_rate) : "";
  return el(`<a class="card" href="#listing-${l.id}" style="text-decoration:none;color:inherit">
    <div class="row between" style="align-items:start;flex-wrap:nowrap">
      <div style="min-width:0;flex:1 1 auto"><h3>${esc(l.name || l.address)}</h3><div class="small muted">${esc([l.address, l.city, l.state].filter(Boolean).join(", "))}</div></div>
      ${l.fit != null ? `<div style="text-align:right;flex:0 0 auto"><div class="score">${l.fit.toFixed(0)}</div><div class="tiny muted">fit</div></div>` : `<div class="tiny muted" style="text-align:right;flex:0 0 auto">${l.matched_excluded ? "structure left out<br>of the ranking" : "not matched<br>to a structure"}</div>`}
    </div>
    <div class="chips"><span class="chip sale">${esc(kind)}</span>${avail || (l.status ? `<span class="chip">${esc(l.status)}</span>` : "")}${l.spaces ? `<span class="chip">${fmtInt(l.spaces)} spaces</span>` : ""}${l.mbe ? `<span class="chip public">MBE goal</span>` : ""}${(l.ark || (l.garage_id && arkByGarage[l.garage_id])) ? `<span class="chip ark">Arkview's garage</span>` : ""}${l.garage_id != null && idx[l.garage_id] !== undefined ? sellerChip(idx[l.garage_id]).replace(/<a /, "<span ").replace(/<\/a>/, "</span>").replace(/ href="#forsale"/, "") : ""}</div>
    <div class="facts">
      <div><dt>${esc(l.price_label || "Asking")}</dt><dd>${price}</dd></div>
      <div><dt>${l.price ? "Per space" : "Broker or owner"}</dt><dd>${l.price ? (pps || "n/a") : esc(((l.broker || l.owner || "n/a") + "").split(/[,(]/)[0])}</dd></div>
      ${listingFacts(l)}
    </div>
    ${l.structure_note ? `<div class="src"><b>Structure:</b> ${esc(l.structure_note)}</div>` : ""}
    ${l.avail_note ? `<div class="src"><b>Status:</b> ${esc(l.avail_note)}</div>` : ""}${l.located_by === "city" ? `<div class="src">No geocode: rates and taxes taken from the city's mapped garages.</div>` : ""}
    ${l.evidence ? `<div class="src">"${esc(l.evidence)}"</div>` : ""}
  </a>`);
}

function valueGap(l) {
  return l.price_to_value != null ? `${Math.round(l.price_to_value * 100)}% of the modeled value (${fmtMoney(l.model_value)} at the ${esc((l.d && l.d.tier) || "metro")} tier cap of ${fmtPct(l.d && l.d.cap_rate)})` : "";
}
function listingFacts(l) {
  const r = l.roi;
  if (l.roi_na) return `<div><dt>Return</dt><dd>n/a</dd><div class="src">${esc(l.roi_na)}${l.price_to_value != null ? `. The ${esc((l.price_label || "price").toLowerCase())} is ${valueGap(l)}` : ""}</div></div>`;
  if (l.roi_stated) {
    const gap = r && r.noi_y1 && l.noi_stated ? ` (model NOI ${Math.round(r.noi_y1 / l.noi_stated * 100)}% of stated)` : "";
    return `<div><dt>Levered IRR at stated NOI</dt><dd>${irrText(l.roi_stated)}</dd></div>
      <div><dt>Stated going-in cap</dt><dd>${fmtPct(l.noi_stated / l.price)}</dd><div class="src">${l.stated_only ? "leased: the operating model does not apply" : "stated NOI " + fmtMoney(l.noi_stated) + gap}</div></div>`;
  }
  if (!l.price && l.value_at_stated) return `<div><dt>Stated NOI</dt><dd>${fmtMoney(l.noi_stated)}</dd></div>
      <div><dt>Value at stated NOI</dt><dd>${fmtMoney(l.value_at_stated)}</dd><div class="src">at the ${esc((l.d && l.d.tier) || "")} tier cap of ${fmtPct(l.d && l.d.cap_rate)}</div></div>`;
  const stab = l.roi_mode === "value_add" ? ", stabilized" : l.roi_mode === "leasehold" ? " before ground rent" : "";
  if (!l.price && r) return `<div><dt>Modeled NOI${stab}</dt><dd>${fmtMoney(r.noi_y1)}</dd><div class="src">${l.spaces ? fmtMoney(r.noi_y1 / l.spaces) + " per space" : ""}</div></div>
      <div><dt>Value at tier cap${l.roi_mode === "value_add" ? ", stabilized" : l.roi_mode === "leasehold" ? ", as fee simple" : ""}</dt><dd>${fmtMoney(l.value_at_cap)}</dd><div class="src">unpriced, so no IRR: it would only restate the ${fmtPct(l.d && l.d.cap_rate)} cap</div></div>`;
  if (l.roi_mode === "leasehold" && r) return `<div><dt>Modeled NOI before ground rent</dt><dd>${fmtMoney(r.noi_y1)}</dd></div>
      <div><dt>Return</dt><dd>enter ground rent</dd><div class="src">leasehold: the ask is ${valueGap(l)} as if fee simple; ground rent is not disclosed</div></div>`;
  if (l.price_flag === "cheap") return `<div><dt>Ask vs modeled value</dt><dd>${Math.round(l.price_to_value * 100)}%</dd><div class="src">${fmtMoney(l.model_value)} at the ${esc((l.d && l.d.tier) || "metro")} tier cap</div></div>
      <div><dt>Modeled levered IRR</dt><dd>not shown</dd><div class="src">a price this far below the model usually means the model misses condition, vacancy, a lease or a restriction; verify NOI first</div></div>`;
  if (l.price_flag === "rich") return `<div><dt>Ask vs modeled value</dt><dd>${l.price_to_value.toFixed(1)}x</dd><div class="src">${fmtMoney(l.model_value)} at the ${esc((l.d && l.d.tier) || "metro")} tier cap; the price rests on income or uses the model does not see</div></div>
      <div><dt>Modeled levered IRR</dt><dd>${r && r.levered_irr != null && r.levered_irr < 0 ? "below 0%" : irrText(r)}</dd><div class="src">going-in cap ${r && r.going_in_cap != null ? fmtPct(r.going_in_cap) : "n/a"} on modeled NOI</div></div>`;
  return `<div><dt>Modeled levered IRR</dt><dd>${irrText(r)}</dd></div>
      <div><dt>Modeled going-in cap</dt><dd>${r && r.going_in_cap != null ? fmtPct(r.going_in_cap) : "n/a"}</dd></div>`;
}
function irrSortKey(l) {
  if (l.roi_stated && l.roi_stated.levered_irr != null) return l.roi_stated.levered_irr;
  if (l.roi_na || l.stated_only || !l.price || l.roi_mode === "leasehold" || l.price_flag === "cheap") return -9;
  return l.roi && l.roi.levered_irr != null ? l.roi.levered_irr : -8;
}

function forsale() {
  const v = el(`<section class="view">
    <div class="grid" style="gap:10px">
      <span class="eyebrow">Monitor</span>
      <h1>For Sale and In Process</h1>
      <p class="lead">Broker listings, auctions and garage condo units from public listing pages, plus public dispositions, RFPs and distressed situations. A listing is matched to a mapped structure within 40 m, or within 120 m with a second sign (a shared name, house number or space count). Cards lead with the return at the stated NOI where there is one; where the ask is under two-thirds of the model's own value they show that gap instead of an IRR; unpriced rows show NOI and value. Sold and closed rows carry no return, and "for sale now" counts only active listings.</p>
    </div>
    <div class="controls">
      <label for="fsKind">Type<select id="fsKind"><option value="">All</option><option value="private">Broker listings and auctions</option><option value="public">Public and distressed</option></select></label>
      <label for="fsState">State<select id="fsState"><option value="">All</option></select></label>
      <label for="fsLive">Status<select id="fsLive"><option value="available">For sale now</option><option value="unconfirmed">Unconfirmed</option><option value="process">Public processes to watch</option><option value="">All, incl. sold</option></select></label>
      <label for="fsSort">Sort<select id="fsSort"><option value="fit">Arkview fit</option><option value="irr">Levered IRR (priced, unflagged rows)</option><option value="price">Asking price</option><option value="spaces">Spaces</option><option value="new">Newest seen</option></select></label>
    </div>
    <div class="grid" style="gap:10px"><h2>Seller Programs</h2><p class="small muted">Owners already selling garages. The garages in the universe linked to them are a call list that no listing shows yet.</p><div class="grid g2" id="fsSellers"></div></div>
    <div class="small muted" id="fsCount"></div>
    <div class="grid g2" id="fsList"></div>
    <div class="note navy small"><b>Coverage:</b> ${esc(D.meta.listing_coverage)}</div>
  </section>`);
  app.appendChild(v);
  (D.sellers || []).forEach(sl => {
    const facts = sl.facts.map(f => `<li class="small">${esc(f.text)}${f.url ? ` (<a href="${esc(f.url)}" target="_blank" rel="noopener">source</a>)` : ""}${f.listing ? ` (<a href="#listing-${esc(f.listing)}">listing</a>)` : ""}</li>`).join("");
    const gl = sl.garages.slice(0, 12).map(i => `<li class="small"><a href="#garage-${G.id[i]}">${esc(garageName(i))}</a> <span class="muted">${esc(place(i))}, fit ${G.fit[i].toFixed(0)}${G.sp[i] ? ", ~" + fmtInt(G.sp[i]) + " spaces" : ""}</span>${arkChip(i)}${saleChip(i)}</li>`).join("");
    $("#fsSellers").appendChild(el(`<div class="card"><span class="eyebrow">Seller program</span><h3>${esc(sl.name)}</h3><p class="small">${esc(sl.lead)}</p><ul class="grid" style="gap:4px;padding-left:18px;margin:0">${facts}</ul><details${window.innerWidth > 700 ? " open" : ""}><summary class="eyebrow" style="margin-top:8px;cursor:pointer">${fmtInt(sl.n_garages)} linked garages in the universe${sl.n_garages > 12 ? ", top 12 by fit" : ""}</summary><ul class="grid" style="gap:3px;padding-left:18px;margin:6px 0 0">${gl}</ul></details><p class="tiny muted">${esc(sl.note)}</p></div>`));
  });
  const states = [...new Set(D.listings.map(l => l.state).filter(Boolean))].sort();
  states.forEach(s => $("#fsState").appendChild(el(`<option>${esc(s)}</option>`)));
  const draw = () => {
    const kind = $("#fsKind").value, st = $("#fsState").value, live = $("#fsLive").value, sort = $("#fsSort").value;
    let ks = D.listings.map((_, k) => k).filter(k => {
      const l = D.listings[k];
      const av = l.availability || (l.live ? "available" : "unconfirmed");
      const okLive = !live || (live === "available" && av === "available") || (live === "unconfirmed" && av === "unconfirmed") || (live === "process" && ["watch", "in process", "closed to bids"].includes(av));
      return (!kind || l.sweep === kind) && (!st || l.state === st) && okLive;
    });
    const key = { fit: l => l.fit ?? -1, irr: irrSortKey, price: l => l.price ?? -1, spaces: l => l.spaces ?? -1, new: l => l.seen || "" }[sort];
    ks.sort((a, b) => { const x = key(D.listings[a]), y = key(D.listings[b]); return x < y ? 1 : x > y ? -1 : 0; });
    $("#fsCount").textContent = `${ks.length} of ${D.listings.length} opportunities`;
    const box = $("#fsList"); box.innerHTML = "";
    ks.forEach(k => box.appendChild(listingCard(k)));
  };
  ["fsKind", "fsState", "fsLive", "fsSort"].forEach(id => $("#" + id).addEventListener("change", draw));
  draw();
}

function listingView(id) {
  const k = D.listings.findIndex(l => String(l.id) === id);
  if (k < 0) { app.appendChild(el(`<section class="view"><h1>Listing not found</h1><p><a href="#forsale">Back to For Sale</a></p></section>`)); return; }
  const l = D.listings[k];
  const i = l.garage_id != null ? idx[l.garage_id] : undefined;
  const v = el(`<section class="view">
    <div class="grid" style="gap:8px">
      <a href="#forsale" class="small">For Sale</a>
      <h1>${esc(l.name || l.address)}</h1>
      <div class="muted">${esc([l.address, l.city, l.state, l.zip].filter(Boolean).join(", "))}</div>
      <div class="chips"><span class="chip sale">${esc(l.sweep === "public" ? (l.item_type || "public") : (l.sale_type || "listing"))}</span>${l.availability ? `<span class="chip">${esc(l.availability)}</span>` : ""}${l.status && l.status !== l.availability ? `<span class="chip">${esc(l.status)}</span>` : ""}${l.condo ? `<span class="chip">condo unit</span>` : ""}${l.mbe ? `<span class="chip public">MBE goal</span>` : ""}${i !== undefined ? laneChip(i) : ""}</div>
    </div>
    <div class="panel"><div class="facts">
      <div><dt>${esc(l.price_label || "Asking")}</dt><dd>${l.price ? fmtMoney(l.price) : "Unpriced"}</dd></div>
      <div><dt>Spaces (stated)</dt><dd>${l.spaces ? fmtInt(l.spaces) : "n/a"}</dd></div>
      <div><dt>Per space</dt><dd>${l.price && l.spaces ? fmtMoney(l.price / l.spaces) : "n/a"}</dd></div>
      <div><dt>Stated cap rate</dt><dd>${l.cap_rate ? fmtPct(l.cap_rate) : "n/a"}</dd></div>
      <div><dt>Stated NOI</dt><dd>${l.noi ? fmtMoney(l.noi) : "n/a"}</dd></div>
      <div><dt>Broker or owner</dt><dd>${esc(l.broker || l.owner || "n/a")}</dd></div>
      <div><dt>First seen or listed</dt><dd>${esc(l.seen || "n/a")}</dd></div>
      <div><dt>Arkview fit</dt><dd>${l.fit != null ? l.fit.toFixed(0) + " of 100" : "not ranked"}</dd>${l.fit == null && l.matched_excluded ? `<div class="src">matched a mapped structure ${fmtInt(l.match_dist_m)} m away that is left out of the ranking (${esc(l.matched_excluded)})</div>` : l.fit == null && l.nearest_m != null ? `<div class="src">nearest mapped structure ${fmtInt(l.nearest_m)} m away, not confirmed as this garage</div>` : ""}</div>
      ${l.roi_stated ? `<div><dt>Levered IRR at stated NOI</dt><dd>${irrText(l.roi_stated)}</dd><div class="src">NOI ${fmtMoney(l.noi_stated)}, same debt and exit</div></div>` : ""}
      <div><dt>Modeled levered IRR</dt><dd>${!l.price ? "n/a" : (l.price_flag === "cheap" || l.roi_mode === "leasehold") ? "not shown" : irrText(l.roi)}</dd><div class="src">${!l.price ? "unpriced" : l.price_flag === "cheap" ? "ask is " + valueGap(l) : l.roi_mode === "leasehold" ? "leasehold: ground rent not disclosed" : l.price_flag === "rich" ? `at the asking price, model NOI; the ask is ${l.price_to_value.toFixed(1)}x the modeled value` : "at the asking price, model NOI"}</div></div>
    </div>
    ${l.terms ? `<p class="small" style="margin-top:10px">${esc(l.terms)}</p>` : ""}
    ${l.evidence ? `<p class="src" style="margin-top:8px">Evidence: "${esc(l.evidence)}"</p>` : ""}
    <p class="small" style="margin-top:8px">${l.url ? `<a href="${esc(l.url)}" target="_blank" rel="noopener">Source listing</a>` : ""}${i !== undefined ? ` &middot; <a href="#garage-${G.id[i]}">Garage card (matched ${fmtInt(l.match_dist_m)} m away)</a>` : l.matched_excluded ? ` &middot; <span class="muted">Matched structure is not ranked (${esc(l.matched_excluded)})</span>` : ` &middot; <span class="muted">No confirmed structure match</span>`}${l.lat ? ` &middot; <a href="https://www.google.com/maps/search/?api=1&query=${l.lat},${l.lon}" target="_blank" rel="noopener">Google Maps</a>` : ""}</p>
    </div>
    <div class="grid" style="gap:10px"><h2>Rough ROI at the Asking Price</h2><div id="roiBox"></div></div>
  </section>`);
  app.appendChild(v);
  if (l.structure_note) $("#roiBox").appendChild(el(`<div class="note small"><b>Structure:</b> ${esc(l.structure_note)}</div>`));
  if (l.roi_na) { $("#roiBox").appendChild(el(`<div class="note small">${esc(l.roi_na)}.${/ground lease/i.test(l.roi_na) ? " Value it on the ground rent schedule in the offering memorandum." : ""}${l.price_to_value != null ? ` The ${esc((l.price_label || "price").toLowerCase())} is ${valueGap(l)}: ${l.price_to_value < 1 ? "evidence that the model overstates this garage's income, or that the seller took a policy price" : "the price rests on more than the modeled income"}.` : ""}</div>`)); return; }
  if (l.stated_only) {
    const rs = l.roi_stated || {};
    $("#roiBox").appendChild(el(`<div class="panel"><div class="facts"><div><dt>Stated NOI</dt><dd>${fmtMoney(l.noi_stated)}</dd></div><div><dt>Stated going-in cap</dt><dd>${l.price ? fmtPct(l.noi_stated / l.price) : "n/a"}</dd></div><div><dt>Levered IRR at stated NOI</dt><dd>${irrText(rs)}</dd><div class="src">default debt and growth, exit at the stated cap plus the spread</div></div><div><dt>Year 1 DSCR</dt><dd>${rs.dscr_y1 == null ? "n/a" : rs.dscr_y1.toFixed(2) + "x"}</dd></div></div></div>`));
    return;
  }
  const base = listingDefaults(l);  // the listing's own defaults (automated opex, its tax and tier), computed in Python
  if (l.spaces) base.spaces = l.spaces;
  if (l.price) base.price = l.price;
  const notes = [];
  if (l.noi_stated) notes.push(`The listing states NOI of ${fmtMoney(l.noi_stated)}${l.price ? `, a ${fmtPct(l.noi_stated / l.price)} cap on the ask` : ""}. The calculator below models NOI from rates; compare the two before trusting either.`);
  if (l.price_flag === "cheap") notes.push(`<b>Price check:</b> the ask is ${valueGap(l)}. A gap this wide usually means the model is missing something: condition and deferred capex, vacancy, a below-market lease, ground rent, or a deed or use restriction. Treat the IRR below as unverified until the seller's NOI is in hand.`);
  if (l.price_flag === "rich") notes.push(`<b>Price check:</b> the ask is ${valueGap(l)}. The price likely rests on income or uses the model does not see (contract parking, owner-user or redevelopment value); ask for the operating statement.`);
  if (l.roi_mode === "leasehold") notes.push(`<b>Leasehold:</b> enter the annual ground rent under Expenses; at zero the figures below treat the garage as fee simple and overstate the return.`);
  if (l.roi_mode === "value_add") notes.push(`<b>Value-add:</b> the defaults are a stabilized garage. Lower the occupancies to the in-place level to see year 1 as it stands.`);
  roiPanel($("#roiBox"), base, { note: notes.length ? notes.join("<br>") : null, unverified: l.price_flag === "cheap" || l.roi_mode === "leasehold", basePrice: l.price });
}

function listingDefaults(l) {
  // defaults computed in Python at the listing's location (src/roi/defaults.py), shipped in data.json
  const c = D.params.roi, d = l.d || {};
  const tier = d.tier || "other";
  return { spaces: l.spaces || 300, spaces_assumed: !l.spaces, monthly_rate: d.monthly_rate ?? c.default_cbd_monthly, transient_ticket: d.transient_ticket ?? c.default_cbd_daily,
    parking_tax: d.parking_tax ?? 0, property_tax_rate: d.property_tax_rate ?? D.stateTax[l.state] ?? 0.015, cap_rate: d.cap_rate ?? c.cap_rate_by_tier.other,
    opex_pct: d.opex_pct ?? c.opex_pct, other_income: 0, price: l.price || null, loc_factor: d.loc_factor ?? null, tier,
    monthly_share: c.monthly_share, monthly_occupancy: c.monthly_occupancy, transient_occupancy: c.transient_occupancy, operating_days: c.operating_days,
    reserve_per_space: c.reserve_per_space, acq_cost_pct: c.acq_cost_pct, ltv: c.ltv, rate: c.rate, amort_years: c.amort_years, io_years: c.io_years,
    revenue_growth: c.revenue_growth, expense_growth: c.expense_growth, hold_years: c.hold_years, exit_cap_spread: c.exit_cap_spread, sale_cost_pct: c.sale_cost_pct };
}

// ---------- Ranked
let rankedState = { st: "", metro: "", lane: "", size: "", q: "", min: 0, shown: 150, sort: "fit", own: "hide" };
function ranked() {
  const v = el(`<section class="view">
    <div class="grid" style="gap:10px">
      <span class="eyebrow">Screen</span>
      <h1>Ranked Universe</h1>
      <p class="lead">${fmtInt(D.meta.n_ranked)} structured garages ranked by Arkview fit. Private and residential garages are excluded. Municipal garages sit in their own lane because they change hands through RFPs and concessions, where Arkview's MBE certification can count.</p>
    </div>
    <div class="controls">
      <label for="rkQ">Search<input id="rkQ" type="search" placeholder="Name, operator or city"></label>
      <label for="rkSt">State<select id="rkSt"><option value="">All</option></select></label>
      <label for="rkMetro">Metro<select id="rkMetro"><option value="">All</option></select></label>
      <label for="rkLane">Lane<select id="rkLane"><option value="">All ranked</option><option value="core">Core</option><option value="public">Public</option><option value="anchored">Anchored</option><option value="institutional">Institutional</option></select></label>
      <label for="rkSize">Size<select id="rkSize"><option value="">Any</option><option value="a">Under 100</option><option value="b">100–1,000 (Arkview band)</option><option value="c">1,000–2,500</option><option value="d">Over 2,500</option><option value="u">Unknown</option></select></label>
      <label for="rkMin">Min fit<input id="rkMin" type="number" min="0" max="100" step="5" value="0" style="width:80px"></label>
      <label for="rkOwn">Arkview's own<select id="rkOwn"><option value="hide">Hide</option><option value="show">Show</option></select></label>
      <label for="rkSort">Sort<select id="rkSort"><option value="fit">Fit</option><option value="spaces">Spaces</option><option value="jobs">Jobs within 800 m</option><option value="noi">Modeled NOI per space</option></select></label>
    </div>
    <div class="small muted" id="rkCount"></div>
    <div class="tablewrap"><table><thead><tr><th>#</th><th>Garage</th><th>Place</th><th>Lane</th><th class="n">Spaces</th><th class="n">Jobs 800 m</th><th class="n">Hotels</th><th class="n">Transit</th><th class="n">Fit</th><th>Breakdown</th></tr></thead><tbody id="rkBody"></tbody></table></div>
    <div class="row"><button class="btn ghost" id="rkMore" type="button">Show 150 more</button></div>
  </section>`);
  app.appendChild(v);
  [...new Set(G.st)].sort().forEach(s => $("#rkSt").appendChild(el(`<option>${esc(s)}</option>`)));
  D.metros.slice().sort((a, b) => b.garages - a.garages).slice(0, 150).forEach(m => $("#rkMetro").appendChild(el(`<option value="${m.mi}">${esc(m.name)} (${m.garages})</option>`)));
  const s = rankedState;
  $("#rkQ").value = s.q; $("#rkSt").value = s.st; $("#rkMetro").value = s.metro; $("#rkLane").value = s.lane; $("#rkSize").value = s.size; $("#rkMin").value = s.min; $("#rkSort").value = s.sort; $("#rkOwn").value = s.own;
  const irrCache = new Map();
  const noiOf = i => { if (!G.sp[i]) return -9e9; if (!irrCache.has(i)) { const r = roi(garageDefaults(i)); irrCache.set(i, r.noi_per_space ?? -9e9); } return irrCache.get(i); };
  const draw = () => {
    s.q = $("#rkQ").value.trim().toLowerCase(); s.st = $("#rkSt").value; s.metro = $("#rkMetro").value; s.lane = $("#rkLane").value; s.size = $("#rkSize").value; s.min = +$("#rkMin").value || 0; s.sort = $("#rkSort").value; s.own = $("#rkOwn").value;
    let rows = [];
    for (let i = 0; i < N; i++) {
      if (s.own === "hide" && G.ao[i]) continue;
      if (s.st && G.st[i] !== s.st) continue;
      if (s.metro !== "" && String(G.m[i]) !== s.metro) continue;
      if (s.lane && laneOf(i) !== s.lane) continue;
      if (G.fit[i] < s.min) continue;
      const sp = G.sp[i];
      if (s.size === "a" && !(sp && sp < 100)) continue;
      if (s.size === "b" && !(sp >= 100 && sp <= 1000)) continue;
      if (s.size === "c" && !(sp > 1000 && sp <= 2500)) continue;
      if (s.size === "d" && !(sp > 2500)) continue;
      if (s.size === "u" && sp) continue;
      if (s.q) { const hay = ((G.n[i] || "") + " " + (G.op[i] || "") + " " + (CITY[G.c[i]] || "") + " " + (METRO[G.m[i]] || "")).toLowerCase(); if (!hay.includes(s.q)) continue; }
      rows.push(i);
    }
    const key = { fit: i => G.fit[i], spaces: i => G.sp[i] || 0, jobs: i => G.j8[i], noi: noiOf }[s.sort] || (i => G.fit[i]);
    rows.sort((a, b) => key(b) - key(a));
    $("#rkCount").textContent = `${fmtInt(rows.length)} garages match`;
    const body = $("#rkBody"); body.innerHTML = "";
    rows.slice(0, s.shown).forEach((i, r) => {
      const tr = el(`<tr class="click"><td class="n">${r + 1}</td><td><span class="nm">${esc(garageName(i))}</span> ${saleChip(i)} ${arkChip(i)}${sellerChip(i)}${G.tr[i] ? ` <span class="chip">${esc(G.tr[i])}</span>` : ""}<div class="tiny muted">${esc([G.op[i], G.ml[i] != null ? "most like " + D.dicts.arkNames[G.ml[i]].replace(" Garage", "") : ""].filter(Boolean).join(" · "))}</div></td><td>${esc(place(i))}</td><td>${laneChip(i)}</td><td class="n">${G.sp[i] ? "~" + fmtInt(G.sp[i]) : "n/a"}</td><td class="n">${fmtInt(G.j8[i])}</td><td class="n">${G.h8[i]}</td><td class="n">${G.t8[i]}</td><td class="n"><b>${G.fit[i].toFixed(0)}</b></td><td style="min-width:120px">${scoreBar(i)}</td></tr>`);
      tr.addEventListener("click", () => { location.hash = "garage-" + G.id[i]; });
      body.appendChild(tr);
    });
    $("#rkMore").hidden = rows.length <= s.shown;
  };
  ["rkSt", "rkMetro", "rkLane", "rkSize", "rkMin", "rkSort", "rkOwn"].forEach(id => $("#" + id).addEventListener("change", () => { s.shown = 150; draw(); }));
  $("#rkQ").addEventListener("input", () => { s.shown = 150; draw(); });
  $("#rkMore").addEventListener("click", () => { s.shown += 150; draw(); });
  draw();
}

// ---------- Garage card
function garageView(id) {
  const i = idx[id];
  if (i === undefined) { app.appendChild(el(`<section class="view"><h1>Garage not found</h1><p><a href="#ranked">Back to Ranked</a></p></section>`)); return; }
  const prof = D.profile.profile, lvls = Math.max(1, Math.round(G.lv[i] || 1)), under = TYPES[G.ty[i]] === "underground";
  const pct = (D.pctRank && D.pctRank[i] != null) ? D.pctRank[i] : null;
  const ls = listingByGarage[G.id[i]] || [];
  const ark = arkByGarage[G.id[i]];
  const v = el(`<section class="view">
    <div class="grid" style="gap:8px">
      <a href="#ranked" class="small">Ranked</a>
      <div class="row between" style="align-items:start">
        <div style="min-width:0"><h1>${esc(garageName(i))}</h1><div class="muted">${esc(place(i))}${METRO[G.m[i]] ? " &middot; " + esc(METRO[G.m[i]]) : ""}</div></div>
        <div style="text-align:right"><div class="score" style="font-size:2.2rem">${G.fit[i].toFixed(0)}</div><div class="tiny muted">Arkview fit${pct != null ? `, top ${Math.max(1, Math.ceil(100 - pct))}%` : ""}</div></div>
      </div>
      <div class="chips">${laneChip(i)}<span class="chip">${esc(USES[G.uc[i]])}</span><span class="chip">${esc(TYPES[G.ty[i]])}</span>${saleChip(i)}${arkChip(i)}${sellerChip(i)}${G.tr[i] ? `<span class="chip">${esc(G.tr[i])}</span>` : ""}</div>
      ${G.ml[i] != null ? `<div class="small muted">Most like Arkview's ${esc(D.dicts.arkNames[G.ml[i]])} on size, jobs, hotels, transit and office jobs within 800 m.</div>` : ""}
    </div>
    ${G.tr[i] ? `<div class="note small"><b>Recently traded:</b> this structure matches a sale in the comps set (${esc(G.tr[i])}), so its owner has just bought.</div>` : ""}
    ${ark ? `<div class="note navy small"><b>Arkview owns this garage:</b> ${esc(ark.garage)}, ${fmtInt(ark.spaces)} spaces per Arkview. The estimate here is ~${fmtInt(G.sp[i])} spaces.</div>` : ""}
    ${ls.length ? `<div class="note small"><b>On the market:</b> ${ls.map(k => `<a href="#listing-${D.listings[k].id}">${esc(D.listings[k].name || D.listings[k].address)}</a> (${D.listings[k].price ? fmtMoney(D.listings[k].price) : "unpriced"})`).join("; ")}</div>` : ""}
    <div class="two">
      <div class="panel grid" style="gap:14px">
        <h3>The Structure</h3>
        <div class="facts">
          <div><dt>Spaces</dt><dd>${G.sp[i] ? "~" + fmtInt(G.sp[i]) : "unknown"}</dd><div class="src">${esc(SRC[G.ss[i]])}</div></div>
          <div><dt>Levels</dt><dd>${G.lv[i] ? fmtInt(G.lv[i]) : "n/a"}</dd><div class="src">${esc(D.dicts.levelSrc[G.ls[i]] || "")}</div></div>
          <div><dt>Footprint</dt><dd>${G.fp[i] ? fmtInt(G.fp[i] * 10.7639) + " SF" : "n/a"}</dd></div>
          <div><dt>Operator or brand</dt><dd>${esc(G.op[i] || "not tagged")}</dd></div>
          <div><dt>Access and fee</dt><dd>${esc([G.ac[i], G.fe[i]].filter(Boolean).join(", ") || "not tagged")}</dd></div>
          <div><dt>Classified as</dt><dd>${esc(USES[G.uc[i]])}</dd><div class="src">${esc(D.dicts.reasons[G.ur[i]] || "")}</div></div>
        </div>
        <div><div class="eyebrow" style="margin-bottom:6px">Section, ~${G.sp[i] ? fmtInt(G.sp[i] / lvls) : "?"} spaces per level</div>
          <div class="levels">${Array.from({ length: Math.min(lvls, 12) }, (_, k) => { const n = under ? -(k + 1) : lvls - k; return `<div class="lv${under ? " under" : ""}"><span>${under ? "B" + (k + 1) : "P" + n}</span><span class="b"></span></div>`; }).join("")}${under ? "" : `<div class="ground"></div>`}</div>
        </div>
        <p class="small">${G.web[i] ? `<a href="${esc(G.web[i])}" target="_blank" rel="noopener">Website</a> &middot; ` : ""}<a href="https://www.google.com/maps/search/?api=1&query=${G.la[i]},${G.lo[i]}" target="_blank" rel="noopener">Google Maps</a> &middot; <a href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${G.la[i]},${G.lo[i]}" target="_blank" rel="noopener">Street View</a> &middot; <a href="https://www.openstreetmap.org/?mlat=${G.la[i]}&mlon=${G.lo[i]}#map=18/${G.la[i]}/${G.lo[i]}" target="_blank" rel="noopener">OpenStreetMap</a></p>
      </div>
      <div class="panel grid" style="gap:12px">
        <h3>Walking-Distance Market</h3>
        <p class="small muted">Within 800 m (about half a mile). The yellow tick marks the median of Arkview's six garages.</p>
        <div class="grid" style="gap:8px" id="ctxBars"></div>
        <div class="small">${[["Nearest hotel", G.nh[i]], ["Nearest transit", G.nt[i]], ["Nearest venue", G.nv[i]]].filter(x => x[1]).map(x => `<div><span class="muted">${x[0]}:</span> ${esc(x[1])}</div>`).join("") || `<span class="muted">No named hotel, station or venue within 400 m.</span>`}</div>
        <div class="small muted">Other structured garages within 400 m: ${fmtInt(G.g4[i])} with ~${fmtInt(G.s4[i])} spaces.</div>
        <h3 style="margin-top:6px">Score Breakdown</h3>
        <div id="ptsBars" class="grid" style="gap:6px"></div>
      </div>
    </div>
    <div class="grid" style="gap:10px"><h2>Rough ROI</h2><div id="roiBox"></div></div>
  </section>`);
  app.appendChild(v);
  const bars = [["Jobs", G.j8[i], prof.jobs_800.median], ["Office jobs", G.o8[i], prof.office_800.median], ["Hotels", G.h8[i], prof.hotel_800.median],
    ["Transit stations", G.t8[i], prof.transit_800.median], ["Venues", G.v8[i], prof.venue_800.median], ["Civic buildings", G.cv8[i], prof.civic_800.median]];
  const cb = $("#ctxBars");
  bars.forEach(([lab, val, med]) => {
    const scale = Math.max(val, med) * 1.15 || 1;
    cb.appendChild(el(`<div class="cmpbar"><span>${lab}</span><div class="track"><div class="fill" style="width:${Math.min(100, val / scale * 100)}%"></div><div class="tick" style="left:${Math.min(99, med / scale * 100)}%"></div></div><span class="num" style="text-align:right">${fmtInt(val)}</span></div>`));
  });
  const names = ["Size", "Density", "Demand mix", "Metro", "Structure", "Lane"], maxes = [20, 30, 20, 10, 10, 10];
  G.ps[i].forEach((p, k) => $("#ptsBars").appendChild(el(`<div class="cmpbar"><span>${names[k]}</span><div class="track"><div class="fill" style="width:${p / maxes[k] * 100}%"></div></div><span class="num" style="text-align:right">${p} of ${maxes[k]}</span></div>`)));
  const base = garageDefaults(i);
  if (ls.length && D.listings[ls[0]].price) { base.price = D.listings[ls[0]].price; if (D.listings[ls[0]].spaces) base.spaces = D.listings[ls[0]].spaces; }
  roiPanel($("#roiBox"), base, {});
}

// ---------- ROI panel (shared)
const ROI_FIELDS = [
  ["Revenue", [
    ["spaces", "Spaces", 1, "", "Estimated or stated"],
    ["monthly_rate", "Monthly rate ($)", 1, "", "Quoted, tax-inclusive"],
    ["monthly_share", "Share sold monthly", 100, "%", ""],
    ["monthly_occupancy", "Monthly paid occupancy", 100, "%", ""],
    ["transient_ticket", "Avg transient ticket ($)", 1, "", "Per occupied space-day"],
    ["transient_occupancy", "Transient occupancy", 100, "%", ""],
    ["operating_days", "Operating days", 1, "", ""],
    ["parking_tax", "City parking tax", 100, "%", "Netted from receipts"],
    ["other_income", "Other income ($ per yr)", 1, "", "Retail, cell tower, EV"]]],
  ["Expenses", [
    ["opex_pct", "Operating expenses", 100, "%", "Of net revenue"],
    ["property_tax_rate", "Property tax", 100, "%", "Of price, at most the income value"],
    ["ground_rent", "Ground rent or PILOT ($ per yr)", 1, "", "Leaseholds only"],
    ["reserve_per_space", "Capital reserve ($ per space)", 1, "", "Per year, below NOI"]]],
  ["Price and Debt", [
    ["price", "Price ($)", 1, "", "Blank uses NOI over cap"],
    ["cap_rate", "Market cap rate", 100, "%", "Prices an unpriced garage; sets the exit"],
    ["acq_cost_pct", "Acquisition costs", 100, "%", ""],
    ["ltv", "Loan to value", 100, "%", ""],
    ["rate", "Interest rate", 100, "%", ""],
    ["amort_years", "Amortization (yrs)", 1, "", ""],
    ["io_years", "Interest-only years", 1, "", ""]]],
  ["Growth and Exit", [
    ["revenue_growth", "Revenue growth", 100, "%", "Per year"],
    ["expense_growth", "Expense growth", 100, "%", "Per year"],
    ["hold_years", "Hold (yrs)", 1, "", ""],
    ["exit_cap_spread", "Exit cap spread", 10000, "bps", "Over the higher of market and going-in cap"],
    ["sale_cost_pct", "Selling costs", 100, "%", ""]]],
];
let roiSeq = 0;
function roiPanel(box, base, opts) {
  const uid = "r" + (++roiSeq);
  const x = Object.assign({}, base);
  const form = el(`<div class="roi"><form class="grid" style="gap:12px" id="${uid}f" autocomplete="off"></form><div class="out grid" style="gap:16px" id="${uid}o"></div></div>`);
  box.appendChild(form);
  const f = $("#" + uid + "f");
  ROI_FIELDS.forEach(([grp, items]) => {
    const fs = el(`<fieldset><legend>${grp}</legend></fieldset>`);
    items.forEach(([key, label, mult, unit, hint]) => {
      const val = x[key] == null ? "" : +(x[key] * mult).toFixed(mult === 100 ? 2 : mult === 10000 ? 0 : 0);
      fs.appendChild(el(`<div class="inp"><label for="${uid}_${key}">${label}${unit ? " (" + unit + ")" : ""}</label><input id="${uid}_${key}" data-k="${key}" data-m="${mult}" data-v0="${val}" type="number" step="any" value="${val}" inputmode="decimal">${hint ? `<span class="hint">${hint}</span>` : ""}</div>`));
    });
    f.appendChild(fs);
  });
  f.appendChild(el(`<label class="small" style="display:flex;gap:8px;align-items:flex-start"><input type="checkbox" id="${uid}_mkt" data-b="exit_at_market"${x.exit_at_market ? " checked" : ""}><span>Credit a below-market purchase: exit at the market cap even when the going-in cap is higher</span></label>`));
  f.appendChild(el(`<div class="row"><button class="btn ghost" type="button" id="${uid}reset">Reset to defaults</button><span class="tiny muted">Defaults: ${esc(D.params.roi_note)}${base.loc_factor != null ? ` Rates are ${Math.round(base.loc_factor * 100)}% of the metro's CBD rates for this location.` : ""}</span></div>`));
  f.addEventListener("submit", e => e.preventDefault());
  const read = () => {
    f.querySelectorAll("input[data-k]").forEach(inp => {
      const k = inp.dataset.k, m = +inp.dataset.m, v = inp.value.trim();
      if (v === inp.dataset.v0) { x[k] = base[k]; return; }  // untouched: keep the exact default, not its rounded display
      if (k === "price") { x.price = v === "" ? null : +v; return; }
      if (k === "ground_rent" && v === "") { x.ground_rent = 0; return; }
      if (v !== "" && !isNaN(+v)) x[k] = +v / m;
    });
    f.querySelectorAll("input[data-b]").forEach(inp => { x[inp.dataset.b] = inp.checked; });
  };
  const out = $("#" + uid + "o");
  const render = () => {
    read();
    const r = roi(x);
    const unv = opts.unverified && x.price === opts.basePrice && !(x.ground_rent > 0);
    const irrCls = r.levered_irr == null || unv ? (unv ? "color:var(--muted)" : "") : r.levered_irr >= 0.15 ? "color:var(--good)" : r.levered_irr >= 0.10 ? "" : "color:var(--warn)";
    out.innerHTML = `
      <div class="big">
        <div><div class="v" style="${irrCls}">${fmtPct(r.levered_irr)}</div><div class="l">Levered IRR, ${x.hold_years}-yr hold${unv ? " (unverified: see the check below)" : ""}</div></div>
        <div><div class="v">${fmtX(r.equity_multiple)}</div><div class="l">Equity multiple</div></div>
        <div><div class="v">${fmtPct(r.going_in_cap)}</div><div class="l">Going-in cap rate${x.price ? "" : ", set by the tier cap"}</div></div>
        <div><div class="v">${fmtPct(r.cash_on_cash_y1)}</div><div class="l">Year 1 cash on cash</div></div>
        <div><div class="v">${r.dscr_y1 == null ? "n/a" : r.dscr_y1.toFixed(2) + "x"}</div><div class="l">Year 1 DSCR${x.price ? "" : ", follows from the tier cap"}</div></div>
        <div><div class="v">${fmtPct(r.unlevered_irr)}</div><div class="l">Unlevered IRR</div></div>
      </div>
      ${opts.note ? `<div class="note small">${opts.note}</div>` : ""}
      ${base.spaces_assumed ? `<div class="note small"><b>Size unknown:</b> 300 spaces are assumed so the calculator runs. Enter the real count; every figure scales with it.</div>` : ""}
      ${!x.price ? `<div class="note small"><b>No price:</b> the garage is priced at modeled NOI over the ${esc(base.tier || "metro")} tier cap of ${fmtPct(x.cap_rate)}, so going-in cap, DSCR and debt yield follow from that assumption. Compare garages on NOI and value per space, or enter a price.</div>` : ""}
      <div class="facts">
        <div><dt>Price</dt><dd>${fmtMoney(r.price)}</dd><div class="src">${x.price ? "asking or entered" : "NOI over cap rate"}</div></div>
        <div><dt>Per space</dt><dd>${fmtMoney(r.price_per_space)}</dd><div class="src">${r.price_per_space ? Math.round(r.price_per_space / D.params.replacement_cost * 100) + "% of replacement cost" : ""}</div></div>
        <div><dt>Year 1 revenue</dt><dd>${fmtMoney(r.revenue_y1)}</dd><div class="src">${fmtMoney(r.revenue_per_space)} per space</div></div>
        <div><dt>Year 1 NOI</dt><dd>${fmtMoney(r.noi_y1)}</dd><div class="src">${fmtMoney(r.noi_per_space)} per space</div></div>
        <div><dt>Equity</dt><dd>${fmtMoney(r.equity)}</dd></div>
        <div><dt>Loan</dt><dd>${fmtMoney(r.loan)}</dd><div class="src">debt yield ${fmtPct(r.debt_yield)}</div></div>
        <div><dt>Exit value</dt><dd>${fmtMoney(r.exit_value)}</dd><div class="src">at ${fmtPct(r.exit_cap)}: ${r.exit_cap > x.cap_rate + x.exit_cap_spread + 1e-9 ? "the going-in cap plus the spread, so a cheap price is not assumed to re-rate" : "market cap plus the spread"}</div></div>
        <div><dt>Property tax base</dt><dd>${fmtMoney(r.tax_base)}</dd><div class="src">${x.price && r.tax_base < x.price - 1 ? "the income value, below the price, as an assessor would value it" : "the price"}</div></div>
        <div><dt>Price for a ${fmtPct(HURDLE, 0)} levered IRR</dt><dd>${(() => { const p = priceForIrr(x, HURDLE); return p ? fmtMoney(p) : "n/a"; })()}</dd><div class="src">the most this NOI supports at the default debt; ${(() => { const p = priceForIrr(x, HURDLE); return p && x.spaces ? fmtMoney(p / x.spaces) + " per space" : ""; })()}</div></div>
      </div>
      ${r.debt_service_y1 && r.loan ? `<p class="tiny muted">Loan constant ${fmtPct(r.debt_service_y1 / r.loan)} against a ${fmtPct(r.going_in_cap)} going-in cap: ${r.debt_service_y1 / r.loan > (r.going_in_cap || 0) ? "leverage lowers the return at this price, so returns depend on buying below market or growing NOI" : "leverage adds to the return at this price"}.</p>` : ""}
      <div class="tablewrap"><table><thead><tr><th>Year</th><th class="n">Revenue</th><th class="n">Opex</th>${r.ground_rent_y1 ? `<th class="n">Ground rent</th>` : ""}<th class="n">Prop. tax</th><th class="n">NOI</th><th class="n">Reserve</th><th class="n">Debt service</th><th class="n">Levered CF</th><th class="n">DSCR</th></tr></thead><tbody>
      ${r.years.map(y => `<tr><td>${y.year}</td><td class="n">${fmtMoney(y.revenue)}</td><td class="n">${fmtMoney(y.opex)}</td>${r.ground_rent_y1 ? `<td class="n">${fmtMoney(y.ground_rent)}</td>` : ""}<td class="n">${fmtMoney(y.property_tax)}</td><td class="n">${fmtMoney(y.noi)}</td><td class="n">${fmtMoney(y.reserve)}</td><td class="n">${fmtMoney(y.debt_service)}</td><td class="n">${fmtMoney(y.cf_levered)}</td><td class="n">${y.dscr == null ? "n/a" : y.dscr.toFixed(2)}</td></tr>`).join("")}
      </tbody></table></div>
      <div class="grid g2">
        <div><div class="eyebrow" style="margin-bottom:6px">Levered IRR: exit cap spread by revenue growth</div>${sensTable(x, "exit_cap_spread", [-0.0025, 0, 0.0025, 0.005, 0.0075].map(d => +(x.exit_cap_spread + d).toFixed(4)), v => (v >= 0 ? "+" : "") + Math.round(v * 1e4) + " bps", "revenue_growth", [-0.02, -0.01, 0, 0.01, 0.02].map(d => +(x.revenue_growth + d).toFixed(4)), v => fmtPct(v, 1))}</div>
        <div><div class="eyebrow" style="margin-bottom:6px">Levered IRR: price by occupancy</div>${sensPriceOcc(x)}</div>
      </div>`;
  };
  f.addEventListener("input", render);
  $("#" + uid + "reset").addEventListener("click", () => {
    Object.assign(x, base);
    f.querySelectorAll("input[data-k]").forEach(inp => { const k = inp.dataset.k, m = +inp.dataset.m; inp.value = base[k] == null ? "" : +(base[k] * m).toFixed(m === 100 ? 2 : 0); });
    f.querySelectorAll("input[data-b]").forEach(inp => { inp.checked = !!base[inp.dataset.b]; x[inp.dataset.b] = !!base[inp.dataset.b]; });
    render();
  });
  render();
}
const HURDLE = 0.15;
function priceForIrr(x, target) {
  // bisection on price: the highest price at which the levered IRR still reaches the target
  const f = p => { const r = roi(Object.assign({}, x, { price: p })); return r.levered_irr == null ? -1 : r.levered_irr - target; };
  const base = roi(Object.assign({}, x, { price: null }));
  if (!base.noi_y1 || base.noi_y1 <= 0) return null;
  let lo = base.noi_y1 / 0.5, hi = base.noi_y1 / 0.01;
  if (f(lo) < 0) return null;
  for (let k = 0; k < 60; k++) { const mid = (lo + hi) / 2; if (f(mid) >= 0) lo = mid; else hi = mid; }
  return lo;
}
function sensTable(x, rk, rv, rf, ck, cv, cf) {
  const baseR = x[rk], baseC = x[ck];
  return `<div class="tablewrap"><table class="sens"><thead><tr><th></th>${cv.map(c => `<th class="n">${cf(c)}</th>`).join("")}</tr></thead><tbody>${rv.map(r => `<tr><th>${rf(r)}</th>${cv.map(c => { const y = Object.assign({}, x, { [rk]: r, [ck]: c }); const v = roi(y).levered_irr; const isBase = Math.abs(r - baseR) < 1e-9 && Math.abs(c - baseC) < 1e-9; return `<td class="${isBase ? "base" : ""}">${fmtPct(v)}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function sensPriceOcc(x) {
  const r0 = roi(x), p0 = r0.price;
  const pm = [0.8, 0.9, 1.0, 1.1, 1.2], om = [0.85, 0.95, 1.0, 1.05, 1.15];
  return `<div class="tablewrap"><table class="sens"><thead><tr><th></th>${om.map(o => `<th class="n">${o === 1 ? "base" : (o > 1 ? "+" : "") + Math.round((o - 1) * 100) + "% occ."}</th>`).join("")}</tr></thead><tbody>${pm.map(p => `<tr><th>${fmtMoney(p0 * p)}</th>${om.map(o => { const y = Object.assign({}, x, { price: p0 * p, monthly_occupancy: Math.min(1, x.monthly_occupancy * o), transient_occupancy: Math.min(1, x.transient_occupancy * o) }); const v = roi(y).levered_irr; return `<td class="${p === 1 && o === 1 ? "base" : ""}">${fmtPct(v)}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
}

// ---------- ROI view
function roiView() {
  const v = el(`<section class="view">
    <div class="grid" style="gap:10px">
      <span class="eyebrow">Underwrite</span>
      <h1>ROI Calculator</h1>
      <p class="lead">A first-pass acquisition model for one garage: monthly and transient revenue net of city parking tax, operating expenses as a share of revenue, ground rent for leaseholds, property tax on the price but on no more than the income value, a capital reserve, amortizing debt and an exit on forward NOI at the higher of the market cap and the going-in cap. It is built to say in two minutes whether a garage deserves a real underwriting, and to be refined with Arkview's own operating data.</p>
    </div>
    <div class="controls"><label for="roiPick">Start from<select id="roiPick"></select></label></div>
    <div id="roiBox"></div>
    <div class="panel grid" style="gap:10px"><h3>Where the Defaults Come From</h3><div class="tablewrap"><table><thead><tr><th>Input</th><th>Default</th><th>Source</th></tr></thead><tbody id="roiSrc"></tbody></table></div></div>
  </section>`);
  app.appendChild(v);
  const pick = $("#roiPick");
  const opts = [];
  (D.arkview || []).forEach((a, k) => { if (a.garage_id != null && idx[a.garage_id] !== undefined) opts.push({ label: "Arkview: " + a.garage, fn: () => { const b = garageDefaults(idx[a.garage_id]); b.spaces = a.spaces; return b; } }); });
  topForSale(12).forEach(k => { const l = D.listings[k]; opts.push({ label: "For sale: " + (l.name || l.address), fn: () => { const b = listingDefaults(l); if (l.spaces) b.spaces = l.spaces; if (l.price) b.price = l.price; return b; } }); });
  opts.forEach((o, k) => pick.appendChild(el(`<option value="${k}">${esc(o.label)}</option>`)));
  const show = () => { $("#roiBox").innerHTML = ""; roiPanel($("#roiBox"), opts[+pick.value].fn(), {}); };
  pick.addEventListener("change", show);
  show();
  const tb = $("#roiSrc");
  (D.params.sources || []).forEach(s => tb.appendChild(el(`<tr><td>${esc(s.input)}</td><td class="num">${esc(s.value)}</td><td class="small">${esc(s.source)}${s.url ? ` <a href="${esc(s.url)}" target="_blank" rel="noopener">link</a>` : ""}</td></tr>`)));
}

// ---------- Markets
function markets() {
  const v = el(`<section class="view">
    <div class="grid" style="gap:10px">
      <span class="eyebrow">Markets</span>
      <h1>Metro Rates and Supply</h1>
      <p class="lead">${esc(D.meta.markets_lead || "")}</p>
    </div>
    <div class="controls"><label for="mkQ">Search<input id="mkQ" type="search" placeholder="Metro"></label><label for="mkSort">Sort<select id="mkSort"><option value="garages">Ranked garages</option><option value="fit">Garages scoring 80+</option><option value="monthly">CBD monthly rate</option><option value="sale">For sale</option></select></label></div>
    <div class="tablewrap"><table><thead><tr><th>Metro</th><th>Tier</th><th class="n">Ranked</th><th class="n">Est. spaces</th><th class="n">Score 80+</th><th class="n">For sale</th><th class="n">CBD monthly</th><th class="n">CBD daily</th><th class="n">SpotHero commuter</th><th class="n">SpotHero monthly</th><th>Parking tax</th></tr></thead><tbody id="mkBody"></tbody></table></div>
    <p class="small muted">CBD monthly and daily are the model's defaults (~ estimates). SpotHero columns are the platform's published figures for the metro's main city: the range it offers commuters for a day, and its stated average monthly price (with the median of its featured downtown monthly rates in brackets). Hover a metro's rates for the note on any change. Tax links go to the city or state page read on ${esc(D.meta.built_short)}.</p>
  </section>`);
  app.appendChild(v);
  const draw = () => {
    const q = $("#mkQ").value.trim().toLowerCase(), s = $("#mkSort").value;
    let rows = D.metros.filter(m => !q || m.name.toLowerCase().includes(q));
    const key = { garages: m => m.garages, fit: m => m.top_fit, monthly: m => m.cbd_monthly || 0, sale: m => m.forsale }[s];
    rows.sort((a, b) => key(b) - key(a));
    const tb = $("#mkBody"); tb.innerHTML = "";
    rows.slice(0, 300).forEach(m => {
      const note = m.rate_note ? ` title="${esc(m.rate_note)}"` : "";
      const shm = m.sh_monthly || m.sh_feat ? `${m.sh_monthly ? "$" + fmtInt(m.sh_monthly) : "n/a"}${m.sh_feat ? ` <span class="muted">($${fmtInt(m.sh_feat)})</span>` : ""}` : "";
      const tax = (m.taxes || []).map(t => t.url ? `<a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.label)}</a>` : esc(t.label)).join("<br>");
      tb.appendChild(el(`<tr><td>${esc(m.name)}</td><td>${esc(m.tier || "other")}</td><td class="n">${fmtInt(m.garages)}</td><td class="n">~${fmtInt(m.spaces)}</td><td class="n">${fmtInt(m.top_fit)}</td><td class="n">${m.forsale ? `<b>${m.forsale}</b>` : "0"}</td><td class="n"${note}>${m.cbd_monthly ? "~$" + fmtInt(m.cbd_monthly) : "default"}</td><td class="n"${note}>${m.cbd_daily ? "~$" + fmtInt(m.cbd_daily) : "default"}</td><td class="n">${m.sh_commuter ? (m.sh_url ? `<a href="${esc(m.sh_url)}" target="_blank" rel="noopener">${esc(m.sh_commuter)}</a>` : esc(m.sh_commuter)) : ""}</td><td class="n">${shm}</td><td class="small">${tax}</td></tr>`));
    });
  };
  $("#mkQ").addEventListener("input", draw); $("#mkSort").addEventListener("change", draw);
  draw();
}

// ---------- Calibration
function calibration() {
  const P = D.profile;
  const v = el(`<section class="view">
    <div class="grid" style="gap:10px">
      <span class="eyebrow">Calibration</span>
      <h1>Arkview's Own Garages Set the Profile</h1>
      <p class="lead">${esc(D.meta.calibration_lead)}</p>
    </div>
    <div class="tablewrap"><table><thead><tr><th>Garage</th><th class="n">Spaces</th><th>Acquired</th><th class="n">Jobs 800 m</th><th class="n">Hotels</th><th class="n">Transit</th><th class="n">Metro jobs</th><th>Found in universe</th><th class="n">Size estimate</th><th class="n">Leave-one-out percentile</th></tr></thead><tbody id="calBody"></tbody></table></div>
    <div class="grid g2">
      <div class="panel grid" style="gap:10px"><h3>Profile Used by the Score</h3><div class="tablewrap"><table><thead><tr><th>Measure</th><th class="n">Lowest</th><th class="n">Median</th><th class="n">Highest</th></tr></thead><tbody id="profBody"></tbody></table></div><p class="small muted">${esc(D.meta.loo_text)}</p></div>
      <div class="panel grid" style="gap:10px"><h3>Sale Comps</h3><p class="small muted">${esc(D.meta.comps_text)}</p><div class="tablewrap" style="max-height:420px;overflow:auto"><table><thead><tr><th>Garage</th><th>Place</th><th>Date</th><th class="n">Spaces</th><th class="n">Price</th><th class="n">Per space</th><th>Counted</th></tr></thead><tbody id="compBody"></tbody></table></div></div>
    </div>
    <div class="grid" style="gap:10px"><h2>Revenue Checks</h2><p class="small">${esc(D.meta.checks_text || "")}</p></div>
    <div class="panel grid" style="gap:10px;align-content:start"><h3>Posted Rates at Arkview's Garages</h3><div class="tablewrap"><table><thead><tr><th>Garage</th><th class="n">Posted maximum</th><th class="n">Model day rate</th><th class="n">Location factor</th><th>Listing and match</th></tr></thead><tbody id="postBody"></tbody></table></div><p class="small muted">${esc(D.meta.posted_note || "")}</p></div>
    <div class="panel grid" style="gap:10px;align-content:start"><h3>Listings That State an NOI</h3><p class="small" id="snSum"></p><div class="tablewrap"><table><thead><tr><th>Listing</th><th>Place</th><th class="n">Spaces</th><th class="n">Asking</th><th class="n">Stated NOI</th><th class="n">Modeled NOI</th><th class="n">Modeled as share of stated</th></tr></thead><tbody id="snBody"></tbody></table></div><p class="small muted">Modeled NOI uses the listing's own space count and asking price (property tax on the lower of price and income value) and every other input at its default. These are the only public garage NOIs found, so this is the one test of the revenue level that the model was not fitted to.</p></div>
    <div class="grid g2">
      <div class="panel grid" style="gap:10px;align-content:start"><h3>Mobile Infrastructure Calibration</h3><div class="tablewrap"><table><thead><tr><th>Garage</th><th>City</th><th class="n">Stalls</th><th class="n">Modeled revenue per space</th></tr></thead><tbody id="micBody"></tbody></table></div></div>
      <div class="panel grid" style="gap:10px;align-content:start"><h3>How to Read It</h3><p class="small">${esc(D.meta.mic_note || "")}</p>${D.checks && D.checks.mic && D.checks.mic.source ? `<p class="small"><a href="${esc(D.checks.mic.source.replace(/^.*?(https?:)/, "$1"))}" target="_blank" rel="noopener">Mobile Infrastructure 10-K, FY2025</a></p>` : ""}</div>
    </div>
  </section>`);
  app.appendChild(v);
  const tb = $("#calBody");
  (D.arkview || []).forEach(a => {
    const i = a.garage_id != null ? idx[a.garage_id] : undefined;
    tb.appendChild(el(`<tr${i !== undefined ? ` class="click"` : ""}><td><span class="nm">${esc(a.garage)}</span><div class="tiny muted">${esc(a.address)}</div></td><td class="n">${fmtInt(a.spaces)}</td><td class="small">${esc(a.acq_text || "not found in public records")}</td><td class="n">${fmtInt(a.jobs_800)}</td><td class="n">${fmtInt(a.hotel_800)}</td><td class="n">${fmtInt(a.transit_800)}</td><td class="n">${fmtMoney(a.cbsa_jobs).replace("$", "")}</td><td class="small">${i !== undefined ? `yes, ${fmtInt(a.match_dist_m)} m` : "no structure mapped"}</td><td class="n">${a.est_spaces ? "~" + fmtInt(a.est_spaces) + (a.est_err != null ? ` (${a.est_err > 0 ? "+" : ""}${Math.round(a.est_err * 100)}%)` : "") : "n/a"}</td><td class="n">${a.loo_percentile != null ? a.loo_percentile.toFixed(0) : "n/a"}</td></tr>`));
    if (i !== undefined) tb.lastElementChild.addEventListener("click", () => { location.hash = "garage-" + a.garage_id; });
  });
  const pb = $("#profBody");
  [["Spaces", "spaces_est"], ["Jobs within 800 m", "jobs_800"], ["Office jobs within 800 m", "office_800"], ["Hotels within 800 m", "hotel_800"], ["Transit stations within 800 m", "transit_800"], ["Venues within 800 m", "venue_800"], ["Civic buildings within 800 m", "civic_800"], ["Metro jobs", "cbsa_jobs"]].forEach(([lab, k]) => {
    const p = P.profile[k]; pb.appendChild(el(`<tr><td>${lab}</td><td class="n">${fmtInt(p.min)}</td><td class="n">${fmtInt(p.median)}</td><td class="n">${fmtInt(p.max)}</td></tr>`));
  });
  const cb = $("#compBody");
  (D.comps || []).forEach(c => cb.appendChild(el(`<tr><td>${c.url ? `<a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.name)}</a>` : esc(c.name)}</td><td class="small">${esc([c.city, c.state].filter(Boolean).join(", "))}</td><td class="small">${esc(c.date || "")}</td><td class="n">${c.spaces ? fmtInt(c.spaces) : ""}</td><td class="n">${c.price ? fmtMoney(c.price) : ""}</td><td class="n">${c.pps ? fmtMoney(c.pps) : ""}</td><td class="small">${c.investor ? "investor trade" : esc(c.note || "not counted")}</td></tr>`)));
  const ck = D.checks || {};
  const pb2 = $("#postBody");
  ((ck.posted && ck.posted.rows) || []).forEach(r => pb2.appendChild(el(`<tr><td><span class="nm">${esc(r.garage)}</span></td><td class="n">${r.posted_day_max != null ? "$" + fmtInt(r.posted_day_max) : "n/a"}<div class="tiny muted">${esc(r.posted_basis || "")}</div></td><td class="n">~$${fmtInt(r.model_day_rate)}</td><td class="n">${r.loc_factor != null ? r.loc_factor.toFixed(2) : ""}</td><td class="small" style="min-width:16em">${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc((r.platform || "Listing") + ": " + (r.listing || ""))}</a>` : ""}${r.other ? `<div class="tiny muted">${esc(r.other)}</div>` : ""}${r.match_note ? `<div class="tiny muted">${esc(r.match_note)}</div>` : ""}</td></tr>`)));
  const sn = ck.stated_noi || [], snb = $("#snBody");
  sn.forEach(r => snb.appendChild(el(`<tr class="click"><td><a href="#listing-${esc(r.id)}">${esc(r.name)}</a></td><td class="small">${esc([r.city, r.state].filter(Boolean).join(", "))}</td><td class="n">${fmtInt(r.spaces)}</td><td class="n">${fmtMoney(r.price)}</td><td class="n">${fmtMoney(r.stated)}</td><td class="n">${fmtMoney(r.modeled)}</td><td class="n">${r.ratio != null ? Math.round(r.ratio * 100) + "%" : ""}</td></tr>`)));
  if (sn.length) {
    const rs = sn.map(r => r.ratio).filter(v => v != null).sort((a, b) => a - b), med = rs[Math.floor((rs.length - 1) / 2)] * (rs.length % 2 ? 1 : 0.5) + (rs.length % 2 ? 0 : rs[rs.length / 2] * 0.5);
    const below = rs.filter(v => v < 0.9).length;
    $("#snSum").textContent = `${sn.length} listings state a year 1 NOI. At their own spaces and prices the model's NOI runs from ${Math.round(rs[0] * 100)}% to ${Math.round(rs[rs.length - 1] * 100)}% of the stated figure (median ${Math.round(med * 100)}%), well below it in ${below} of ${sn.length}. Either sellers' figures run high or the jobs-based rates miss premiums inside a metro (visitors in Waikiki, contract parking in Center City); likely both. Read a single garage's modeled NOI as a first pass with a wide band, and where a listing states an NOI its card leads with the return at that NOI.`;
  } else $("#snSum").textContent = "No listing in the current sweep states an NOI.";
  const mb = $("#micBody");
  ((ck.mic && ck.mic.rows) || []).forEach(r => mb.appendChild(el(`<tr><td>${esc(r.name)}</td><td class="small">${esc(r.city + ", " + r.state)}</td><td class="n">${fmtInt(r.stalls)}</td><td class="n">${r.modeled_per_space != null ? fmtMoney(r.modeled_per_space) : ""}</td></tr>`)));
  if (ck.mic) mb.appendChild(el(`<tr><td><b>Space-weighted mean</b></td><td class="small">reported ${fmtMoney(ck.mic.reported_revpas_annual)}</td><td class="n"></td><td class="n"><b>${fmtMoney(ck.mic.modeled_now)}</b></td></tr>`));
}

// ---------- Methods
function methods() {
  const v = el(`<section class="view">
    <div class="grid" style="gap:10px">
      <span class="eyebrow">Methods</span>
      <h1>How the List Is Built</h1>
      <p class="lead">${esc(D.meta.methods_lead)}</p>
    </div>
    <div class="panel grid" style="gap:12px"><h3>Funnel</h3><div class="funnel" id="fun"></div></div>
    <div class="grid g2" id="methBlocks"></div>
  </section>`);
  app.appendChild(v);
  const mx = Math.max(...D.funnel.map(s => s.n));
  D.funnel.forEach(s => $("#fun").appendChild(el(`<div class="st"><span>${esc(s.label)}${s.note ? `<div class="tiny muted">${esc(s.note)}</div>` : ""}</span><div class="bar2${s.y ? " y" : ""}" style="width:${Math.max(0.3, Math.sqrt(s.n / mx) * 100)}%"></div><span class="num" style="text-align:right">${fmtInt(s.n)}</span></div>`)));
  (D.methods || []).forEach(m => $("#methBlocks").appendChild(el(`<div class="panel grid" style="gap:8px"><h3>${esc(m.title)}</h3>${m.body.map(p => `<p class="small">${esc(p)}</p>`).join("")}</div>`)));
}

// ---------- Refine
function refine() {
  const v = el(`<section class="view">
    <div class="grid" style="gap:10px">
      <span class="eyebrow">Refine</span>
      <h1>What Arkview's Knowledge Would Change</h1>
      <p class="lead">${esc(D.meta.refine_lead)}</p>
    </div>
    <div class="grid g2" id="refList"></div>
    <div class="grid" style="gap:10px"><h2>Limitations</h2><p class="small muted">Each limit with what was done about it and what would improve it.</p><ol class="limits" id="limList"></ol></div>
  </section>`);
  app.appendChild(v);
  (D.refine || []).forEach(r => $("#refList").appendChild(el(`<div class="card"><span class="eyebrow">${esc(r.tag)}</span><h3>${esc(r.title)}</h3><p class="small">${esc(r.body)}</p><p class="small muted"><b>Changes:</b> ${esc(r.changes)}</p></div>`)));
  (D.limits || []).forEach(l => $("#limList").appendChild(el(`<li><h4>${esc(l.title)}</h4><p class="small">${esc(l.what)}</p><p class="small"><b>Done:</b> ${esc(l.done)}</p><p class="small"><b>Would improve it:</b> ${esc(l.improve)}</p></li>`)));
}

// ---------- Map
function mapView() {
  const v = el(`<section class="view">
    <div class="grid" style="gap:10px">
      <span class="eyebrow">Map</span>
      <h1>Every Ranked Garage</h1>
      <p class="lead">Scroll or pinch to zoom, drag to pan, tap a dot to open its card. Yellow rings are on the market; navy squares are Arkview's own garages.</p>
    </div>
    <div class="controls">
      <label for="mpLane">Lane<select id="mpLane"><option value="">All ranked</option><option value="core">Core</option><option value="public">Public</option><option value="anchored">Anchored</option><option value="institutional">Institutional</option></select></label>
      <label for="mpMin">Min fit<input id="mpMin" type="number" min="0" max="100" step="5" value="0" style="width:80px"></label>
      <label for="mpSale">Show<select id="mpSale"><option value="">All</option><option value="sale">For sale only</option></select></label>
    </div>
    <div class="mapbox"><canvas id="bigMap" aria-label="Map of ranked garages"></canvas><div class="mapzoom"><button type="button" id="zin" aria-label="Zoom in">+</button><button type="button" id="zout" aria-label="Zoom out">&minus;</button></div></div>
    <div class="legend" id="mpLegend"></div>
  </section>`);
  app.appendChild(v);
  const opts = { legendEl: $("#mpLegend"), lane: "", min: 0, sale: "" };
  const m = drawMap($("#bigMap"), opts);
  const upd = () => { opts.lane = $("#mpLane").value; opts.min = +$("#mpMin").value || 0; opts.sale = $("#mpSale").value; m.redraw(); };
  ["mpLane", "mpMin", "mpSale"].forEach(id => $("#" + id).addEventListener("change", upd));
  $("#zin").addEventListener("click", () => m.zoomBy(1.6));
  $("#zout").addEventListener("click", () => m.zoomBy(1 / 1.6));
}

function drawMap(canvas, opts) {
  const box = canvas.parentElement;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = canvas.clientWidth, H = canvas.clientHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  const ctx = canvas.getContext("2d");
  const proj = d3.geoAlbersUsa().fitExtent([[8, 8], [W - 8, H - 8]], D.states);
  const path = d3.geoPath(proj, ctx);
  const pts = new Float32Array(N * 2);
  for (let i = 0; i < N; i++) { const p = proj([G.lo[i], G.la[i]]); pts[2 * i] = p ? p[0] : NaN; pts[2 * i + 1] = p ? p[1] : NaN; }
  const arkPts = (D.arkview || []).map(a => ({ a, p: proj([a.lon, a.lat]) })).filter(o => o.p);
  let t = d3.zoomIdentity;
  const colors = LANE_COLOR(), stripe = css("--stripe"), line = css("--line"), land = css("--paper"), navy = css("--navy"), ink = css("--ink");
  const visible = i => {
    if (opts.lane && laneOf(i) !== opts.lane) return false;
    if (opts.min && G.fit[i] < opts.min) return false;
    if (opts.sale && !listingByGarage[G.id[i]]) return false;
    return true;
  };
  function redraw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.save(); ctx.translate(t.x, t.y); ctx.scale(t.k, t.k);
    ctx.beginPath(); path(D.states); ctx.fillStyle = land; ctx.fill(); ctx.lineWidth = 0.8 / t.k; ctx.strokeStyle = line; ctx.stroke();
    ctx.restore();
    const r = Math.max(1.1, Math.min(4.5, 0.9 * Math.sqrt(t.k)));
    const order = [];
    for (let i = 0; i < N; i++) if (visible(i)) order.push(i);
    order.sort((a, b) => G.fit[a] - G.fit[b]);
    for (const i of order) {
      const x = pts[2 * i] * t.k + t.x, y = pts[2 * i + 1] * t.k + t.y;
      if (!(x >= -5 && x <= W + 5 && y >= -5 && y <= H + 5)) continue;
      ctx.globalAlpha = 0.35 + 0.65 * (G.fit[i] / 100);
      ctx.fillStyle = colors[laneOf(i)] || ink;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (const i of order) {
      if (!listingByGarage[G.id[i]]) continue;
      const x = pts[2 * i] * t.k + t.x, y = pts[2 * i + 1] * t.k + t.y;
      ctx.lineWidth = 2.2; ctx.strokeStyle = stripe; ctx.beginPath(); ctx.arc(x, y, r + 3.5, 0, 6.2832); ctx.stroke();
    }
    D.listings.forEach(l => {
      if (l.garage_id != null || !l.live || !l.lat) return;
      const p = proj([l.lon, l.lat]); if (!p) return;
      const x = p[0] * t.k + t.x, y = p[1] * t.k + t.y;
      ctx.lineWidth = 2.2; ctx.strokeStyle = stripe; ctx.beginPath(); ctx.arc(x, y, r + 3.5, 0, 6.2832); ctx.stroke();
    });
    arkPts.forEach(o => { const x = o.p[0] * t.k + t.x, y = o.p[1] * t.k + t.y; ctx.fillStyle = navy; ctx.fillRect(x - 5, y - 5, 10, 10); ctx.fillStyle = land; ctx.font = "700 8px Archivo, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("P", x, y + 0.5); });
  }
  const zoom = d3.zoom().scaleExtent([1, 400]).on("zoom", e => { t = e.transform; redraw(); });
  const sel = d3.select(canvas).call(zoom);
  if (opts.small) sel.on("wheel.zoom", null);
  let tip = null;
  const nearest = (mx, my) => {
    let best = -1, bd = 100;
    for (let i = 0; i < N; i++) {
      if (!visible(i)) continue;
      const x = pts[2 * i] * t.k + t.x, y = pts[2 * i + 1] * t.k + t.y, d = (x - mx) ** 2 + (y - my) ** 2;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  };
  canvas.addEventListener("mousemove", e => {
    const b = canvas.getBoundingClientRect(), mx = e.clientX - b.left, my = e.clientY - b.top, i = nearest(mx, my);
    if (!tip) { tip = el(`<div class="tip" hidden></div>`); box.appendChild(tip); }
    if (i < 0) { tip.hidden = true; return; }
    tip.hidden = false;
    tip.innerHTML = `<b>${esc(garageName(i))}</b><br>${esc(place(i))}<br>~${G.sp[i] ? fmtInt(G.sp[i]) : "?"} spaces &middot; fit ${G.fit[i].toFixed(0)}${listingByGarage[G.id[i]] ? " &middot; for sale" : ""}`;
    tip.style.left = Math.min(mx + 12, W - 200) + "px"; tip.style.top = Math.min(my + 12, H - 70) + "px";
  });
  canvas.addEventListener("mouseleave", () => { if (tip) tip.hidden = true; });
  canvas.addEventListener("click", e => { const b = canvas.getBoundingClientRect(), i = nearest(e.clientX - b.left, e.clientY - b.top); if (i >= 0) location.hash = "garage-" + G.id[i]; });
  if (opts.legendEl) opts.legendEl.innerHTML = Object.entries(LANE_LABEL).map(([k, lab]) => `<span><i style="background:${colors[k]}"></i>${lab}</span>`).join("") + `<span><i style="background:transparent;border:2px solid ${stripe}"></i>For sale</span><span><i style="background:${navy};border-radius:2px"></i>Arkview owns</span>`;
  redraw();
  return { redraw, zoomBy: k => sel.transition().duration(250).call(zoom.scaleBy, k) };
}
