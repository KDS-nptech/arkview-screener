"""Rough acquisition ROI for one parking garage. The page's calculator (roi() in src/site/template.html)
runs the same arithmetic, and tests/test_roi_parity.py checks the two agree to the cent.

Revenue:
  monthly   = spaces x monthly_share x monthly_occupancy x monthly_rate x 12
  transient = spaces x (1 - monthly_share) x transient_occupancy x transient_ticket x operating_days
  net revenue = (monthly + transient) / (1 + parking_tax) + other_income
Expenses:
  operating expenses = opex_pct x net revenue (labor, management fee, insurance, utilities,
                       repairs, card and technology fees)
  ground rent        = a leasehold's ground rent or PILOT, in dollars, when known (0 for fee simple)
  property tax       = property_tax_rate x assessed value, where assessed value is the purchase
                       price but no more than the income value (net revenue - opex - ground rent,
                       over the market cap plus the tax rate, as assessors value income property)
  NOI = net revenue - operating expenses - ground rent - property tax
  capital reserve    = reserve_per_space x spaces, below NOI
Price: the asking price when there is one, else the income value (NOI / market cap rate).
Debt: LTV x price, fixed rate, amortizing (interest-only years optional).
Exit: forward NOI over the higher of the market cap rate and the going-in cap, plus a spread, less
selling costs; loan balance repaid. Overpaying shows up as a loss, and a cheap price is not
assumed to re-rate to the market cap unless exit_at_market is set.
"""
from __future__ import annotations

import math
from dataclasses import dataclass, fields


@dataclass
class Inputs:
    spaces: float = 300
    monthly_share: float = 0.55
    monthly_occupancy: float = 0.90
    transient_occupancy: float = 0.55
    monthly_rate: float = 150.0
    transient_ticket: float = 21.0
    operating_days: float = 330
    parking_tax: float = 0.0
    other_income: float = 0.0
    opex_pct: float = 0.35
    property_tax_rate: float = 0.015
    reserve_per_space: float = 150.0
    price: float | None = None
    cap_rate: float = 0.0725             # market cap for the garage's tier: prices an unpriced garage, sets the exit
    acq_cost_pct: float = 0.02
    ltv: float = 0.55
    rate: float = 0.0725
    amort_years: float = 25
    io_years: int = 0
    revenue_growth: float = 0.025
    expense_growth: float = 0.03
    hold_years: int = 5
    exit_cap_spread: float = 0.0025
    sale_cost_pct: float = 0.02
    ground_rent: float = 0.0             # $ per year in year 1 (leasehold ground rent or PILOT); grows with expenses
    exit_at_market: bool = False         # True: exit at the market cap even when bought at a higher going-in cap


FIELDS = {f.name for f in fields(Inputs)}


def pmt(rate: float, n: float, pv: float) -> float:
    """Annual payment on a monthly-amortizing loan."""
    if pv <= 0:
        return 0.0
    if rate == 0:
        return pv / n
    r = rate / 12
    return pv * r / (1 - (1 + r) ** (-n * 12)) * 12


def balance(rate: float, n: float, pv: float, yrs: float) -> float:
    """Loan balance after yrs years of monthly amortization."""
    if pv <= 0:
        return 0.0
    r, k = rate / 12, yrs * 12
    if r == 0:
        return pv * (1 - k / (n * 12))
    pay = pv * r / (1 - (1 + r) ** (-n * 12))
    return pv * (1 + r) ** k - pay * ((1 + r) ** k - 1) / r


def irr(cfs: list[float]) -> float | None:
    """Bisection on [-99%, 200%], the same bracket and iteration count as the page."""
    if not cfs or cfs[0] >= 0 or all(c <= 0 for c in cfs[1:]):
        return None
    lo, hi = -0.99, 2.0

    def npv(r: float) -> float:
        return sum(c / (1 + r) ** t for t, c in enumerate(cfs))

    if npv(lo) * npv(hi) > 0:
        return None
    for _ in range(200):
        mid = (lo + hi) / 2
        if npv(lo) * npv(mid) <= 0:
            hi = mid
        else:
            lo = mid
    return (lo + hi) / 2


def run(x: Inputs) -> dict:
    # whole years, rounded half up like the page's Math.round
    x.hold_years = max(1, int(math.floor((x.hold_years or 1) + 0.5)))
    x.io_years = max(0, int(math.floor((x.io_years or 0) + 0.5)))
    s = x.spaces
    gm = s * x.monthly_share * x.monthly_occupancy * x.monthly_rate * 12
    gt = s * (1 - x.monthly_share) * x.transient_occupancy * x.transient_ticket * x.operating_days
    net = (gm + gt) / (1 + x.parking_tax)
    revenue1 = net + x.other_income
    opex1 = x.opex_pct * revenue1
    gr1 = x.ground_rent or 0.0
    # income value with a loaded cap rate (market cap plus the tax rate): prices an unpriced garage and caps the tax base
    ct = x.cap_rate + x.property_tax_rate
    income_value = (revenue1 - opex1 - gr1) / ct if ct > 0 else 0.0
    price = x.price if x.price else income_value
    tax_base = min(price, max(0.0, income_value)) if x.price else price
    tax1 = x.property_tax_rate * tax_base
    noi1 = revenue1 - opex1 - gr1 - tax1

    loan = x.ltv * price
    acq = x.acq_cost_pct * price
    equity = price + acq - loan
    ds_io = loan * x.rate
    ds_am = pmt(x.rate, x.amort_years, loan)

    years, un, lev = [], [-(price + acq)], [-equity]
    rev, opx, gr, tax = revenue1, opex1, gr1, tax1
    for y in range(1, x.hold_years + 1):
        if y > 1:
            rev *= 1 + x.revenue_growth
            opx *= 1 + x.expense_growth
            gr *= 1 + x.expense_growth
            tax *= 1 + x.expense_growth
        noi = rev - opx - gr - tax
        res = x.reserve_per_space * s * (1 + x.expense_growth) ** (y - 1)
        ds = ds_io if y <= x.io_years else ds_am
        cu = noi - res
        cl = cu - ds
        years.append({"year": y, "revenue": rev, "opex": opx, "ground_rent": gr, "property_tax": tax, "noi": noi, "reserve": res,
                      "debt_service": ds, "cf_unlevered": cu, "cf_levered": cl, "dscr": noi / ds if ds else None})
        un.append(cu)
        lev.append(cl)

    fwd_noi = rev * (1 + x.revenue_growth) - (opx + gr + tax) * (1 + x.expense_growth)
    going_in = noi1 / price if price else None
    # exit at the market cap for the garage's tier plus the spread, or at the going-in cap plus the spread when
    # that is higher, so a cheap price is not assumed to re-rate; run_from_noi sets cap_rate to the stated cap
    base_cap = going_in if (not x.exit_at_market and going_in is not None and going_in > x.cap_rate) else x.cap_rate
    exit_cap = base_cap + x.exit_cap_spread
    sale = fwd_noi / exit_cap * (1 - x.sale_cost_pct) if exit_cap > 0 else 0.0
    am_years = max(0, x.hold_years - x.io_years)
    bal = balance(x.rate, x.amort_years, loan, am_years) if am_years > 0 else loan
    un[-1] += sale
    lev[-1] += sale - bal

    contrib = equity + sum(-c for c in lev[1:] if c < 0)
    dist = sum(c for c in lev[1:] if c > 0)
    return {
        "gross_monthly": gm, "gross_transient": gt, "revenue_y1": revenue1, "opex_y1": opex1,
        "ground_rent_y1": gr1, "property_tax_y1": tax1, "tax_base": tax_base, "income_value": income_value, "noi_y1": noi1,
        "reserve_y1": x.reserve_per_space * s, "price": price,
        "price_per_space": price / s if s else None, "noi_per_space": noi1 / s if s else None,
        "revenue_per_space": revenue1 / s if s else None, "going_in_cap": going_in, "exit_cap": exit_cap,
        "exit_value": sale, "loan": loan, "equity": equity,
        "debt_service_y1": years[0]["debt_service"] if years else None, "dscr_y1": years[0]["dscr"] if years else None,
        "debt_yield": noi1 / loan if loan else None,
        "cash_on_cash_y1": years[0]["cf_levered"] / equity if equity > 0 else None,
        "unlevered_irr": irr(un), "levered_irr": irr(lev),
        "equity_multiple": dist / contrib if equity > 0 and contrib > 0 else None,
        "loan_balance_exit": bal, "years": years,
    }


def run_dict(d: dict) -> dict:
    """Run from a dict of inputs; keys that are not inputs (tier, loc_factor, spaces_assumed) are ignored."""
    return run(Inputs(**{k: v for k, v in d.items() if k in FIELDS}))


def run_from_noi(price: float, noi: float, d: dict | None = None) -> dict:
    """Run on a listing's stated NOI: year 1 revenue is backed out so NOI matches the statement exactly,
    and the exit uses the stated going-in cap plus the spread."""
    x = Inputs(**{k: v for k, v in (d or {}).items() if k in FIELDS})
    x.price = price
    x.cap_rate = noi / price
    tax = x.property_tax_rate * price
    rev = (noi + tax + (x.ground_rent or 0.0)) / max(1e-9, (1 - x.opex_pct))
    net = (x.spaces * x.monthly_share * x.monthly_occupancy * x.monthly_rate * 12
           + x.spaces * (1 - x.monthly_share) * x.transient_occupancy * x.transient_ticket * x.operating_days) / (1 + x.parking_tax)
    x.other_income = rev - net
    return run(x)
