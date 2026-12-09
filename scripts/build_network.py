"""Build src/data/network.generated.js from the NexusFlow seed42 v2 dataset.

Only operational / derived tables are used (no truth/ files), cut at the
snapshot date so the dashboard shows what a manager could see on that day.
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

DATA = Path(sys.argv[1])
OUT = Path(sys.argv[2])
CUTOFF = pd.Timestamp("2026-08-31")

MED_NAME = {"cili-penem": "Cili-penem", "dexal": "Dexal", "bio-cort": "Bio-cort"}
MEDS = ["Cili-penem", "Dexal", "Bio-cort"]

PROVINCE = {
    "Islamabad": "Islamabad Capital Territory",
    "Quetta": "Balochistan",
    "Sukkur": "Sindh", "Larkana": "Sindh", "Jacobabad": "Sindh",
    "Skardu": "Gilgit-Baltistan",
    "Muzaffarabad": "Azad Kashmir", "Kotli": "Azad Kashmir",
    "Rawalakot": "Azad Kashmir", "New Mirpur City": "Azad Kashmir",
}
KP = {"Dera Ismail Khan", "Abbottabad", "Mansehra", "Haripur", "Peshawar",
      "Charsadda", "Bannu", "Kohat", "Swabi", "Mardan", "Chitral",
      "Timargara", "Bat Khela", "Mingora", "Daggar"}
for c in KP:
    PROVINCE[c] = "Khyber Pakhtunkhwa"
REGION_SHORT = {
    "Punjab": "Punjab", "Khyber Pakhtunkhwa": "KP", "Sindh": "Sindh",
    "Balochistan": "Balochistan", "Islamabad Capital Territory": "ICT",
    "Azad Kashmir": "AJK", "Gilgit-Baltistan": "GB",
}

# Map projection fitted to the existing 620x540 Pakistan artwork
# (least squares on the five city pins of the original design).
def project(lat, lon):
    return round(26.62 * (lon - 74.35) + 454.2, 1), round(-32.9 * (lat - 31.55) + 222.2, 1)


def r(x, n=1):
    return None if x is None or (isinstance(x, float) and np.isnan(x)) else round(float(x), n)


wh = pd.read_csv(DATA / "warehouses.csv")
assets = pd.read_csv(DATA / "warehouse_assets.csv")
reports = pd.read_csv(DATA / "operational/warehouse_reports.csv", parse_dates=["sim_date", "available_date"])
demand = pd.read_csv(DATA / "operational/observed_daily_demand.csv", parse_dates=["sim_date", "available_date"])
reqs = pd.read_csv(DATA / "operational/warehouse_requests.csv", parse_dates=["request_date"])
transfers = pd.read_csv(DATA / "operational/warehouse_transfers.csv",
                        parse_dates=["transfer_date", "expected_arrival_date", "stock_snapshot_date"])
ships = pd.read_csv(DATA / "operational/shipments.csv", parse_dates=["dispatch_date", "expected_arrival_date"])
fc = pd.read_csv(DATA / "derived/demand_forecast.csv", parse_dates=["forecast_reference_date", "period_start"])

for df in (assets, reports, demand, reqs, transfers, ships, fc):
    df["medicine"] = df["medicine"].map(MED_NAME)

reports = reports[reports.available_date <= CUTOFF]
demand = demand[demand.available_date <= CUTOFF]

# ---------------------------------------------------------------- warehouses
wh["province"] = wh.city.map(lambda c: PROVINCE.get(c, "Punjab"))
city_counts = wh.groupby("city").warehouse_id.transform("count")
city_rank = wh.groupby("city").cumcount() + 1
wh["label"] = [f"{c} Warehouse" + (f" {k}" if n > 1 else "") for c, k, n in zip(wh.city, city_rank, city_counts)]

latest = reports.sort_values("sim_date").groupby(["warehouse_id", "medicine"]).tail(1).set_index(["warehouse_id", "medicine"])
win = demand[demand.sim_date > CUTOFF - pd.Timedelta(days=29)]
rate28 = win.groupby(["warehouse_id", "medicine"]).reported_demand_units.mean()
assets_i = assets.set_index(["warehouse_id", "medicine"])

# Weekly history: last 26 complete Mon-Sun weeks ending on the last Sunday.
last_sunday = CUTOFF - pd.Timedelta(days=(CUTOFF.weekday() + 1) % 7)
weeks = [last_sunday - pd.Timedelta(days=7 * k) for k in range(25, -1, -1)]
d26 = demand[(demand.sim_date > weeks[0] - pd.Timedelta(days=7)) & (demand.sim_date <= last_sunday)].copy()
d26["week_end"] = d26.sim_date + pd.to_timedelta((6 - d26.sim_date.dt.weekday) % 7, unit="D")
wk_dem = d26.groupby(["warehouse_id", "medicine", "week_end"]).reported_demand_units.sum()
r26 = reports[reports.sim_date.isin(weeks)].set_index(["warehouse_id", "medicine", "sim_date"]).reported_stock_units

fc_ref = fc[fc.forecast_reference_date <= last_sunday].forecast_reference_date.max()
fcl = fc[fc.forecast_reference_date == fc_ref].sort_values("horizon_week")
fc_g = {k: g for k, g in fcl.groupby(["warehouse_id", "medicine"])}

inbound = ships[(ships.dispatch_date <= CUTOFF) & (ships.expected_arrival_date > CUTOFF - pd.Timedelta(days=1))]

warehouses = []
for w in wh.itertuples():
    med, detail = {}, {}
    for m in MEDS:
        k = (w.warehouse_id, m)
        stock = int(latest.loc[k].reported_stock_units)
        rate = float(rate28.get(k, np.nan))
        days = stock / rate if rate and rate > 0 else 99
        med[m] = [stock, round(min(days, 99), 1)]
        a = assets_i.loc[k]
        f = fc_g.get(k)
        detail[m] = {
            "dailyRate": r(rate),
            "inTransit": int(latest.loc[k].reported_in_transit_units),
            "outflow": int(latest.loc[k].customer_outbound_units),
            "reportDate": latest.loc[k].sim_date.strftime("%Y-%m-%d"),
            "capacity": int(a.storage_capacity_units),
            "safetyDays": int(a.safety_stock_days),
            "targetDays": int(a.target_coverage_days),
            "weeklyDemand": [int(wk_dem.get((w.warehouse_id, m, d), 0)) for d in weeks],
            "weeklyStock": [int(r26.get((w.warehouse_id, m, d), 0)) for d in weeks],
            "forecast": [[r(x.p10_units, 0), r(x.p50_units, 0), r(x.p90_units, 0)] for x in f.itertuples()] if f is not None else [],
        }
    x, y = project(w.latitude, w.longitude)
    warehouses.append({
        "id": w.warehouse_id, "label": w.label, "city": w.city, "area": w.source_area_raw,
        "province": w.province, "region": REGION_SHORT[w.province],
        "owner": REGION_SHORT[w.province], "cityId": w.city_id,
        "lat": w.latitude, "lon": w.longitude, "x": x, "y": y,
        "reviewArea": bool(w.area_review_required),
        "holdout": w.city_id == "G1172451",
        "med": med, "detail": detail,
    })

by_id = {w["id"]: w for w in warehouses}

cities = []
for c, g in wh.groupby("city", sort=False):
    x, y = project(g.latitude.iloc[0], g.longitude.iloc[0])
    ids = list(g.warehouse_id)
    inb = inbound[inbound.destination_id.isin(ids)]
    cities.append({"name": c, "province": g.province.iloc[0], "region": REGION_SHORT[g.province.iloc[0]],
                   "lat": g.latitude.iloc[0], "lon": g.longitude.iloc[0],
                   "position": {"x": x, "y": y}, "warehouses": ids, "inbound": int(len(inb))})

# Peer links (proxy km <= 200, as in the dataset's graph) between cities.
def hav(a, b):
    la1, lo1, la2, lo2 = map(np.radians, (a["lat"], a["lon"], b["lat"], b["lon"]))
    h = np.sin((la2 - la1) / 2) ** 2 + np.cos(la1) * np.cos(la2) * np.sin((lo2 - lo1) / 2) ** 2
    return 6371 * 2 * np.arcsin(np.sqrt(h))

links = []
for i, a in enumerate(cities):
    for b in cities[i + 1:]:
        km = max(10, 1.3 * hav(a, b))
        if km <= 200:
            links.append([a["name"], b["name"], round(km)])

# Network flows in the last 7 days (for animated map arcs).
recent_t = transfers[(transfers.transfer_date > CUTOFF - pd.Timedelta(days=7)) & (transfers.status == "executed_in_simulation")]
city_of = dict(zip(wh.warehouse_id, wh.city))
flows = (recent_t.assign(a=recent_t.source_id.map(city_of), b=recent_t.destination_id.map(city_of))
         .query("a != b").groupby(["a", "b"]).quantity.sum().sort_values(ascending=False).head(14))
flows = [[a, b, int(q)] for (a, b), q in flows.items()]

# ------------------------------------------------------- shipment activity
ship_plan = {}
for w in warehouses:
    rows = []
    sw = inbound[(inbound.destination_id == w["id"])].sort_values("expected_arrival_date").head(4)
    for s in sw.itertuples():
        rows.append({"id": s.shipment_id, "direction": "IN", "medicine": s.medicine, "quantity": int(s.quantity),
                     "date": s.expected_arrival_date.strftime("%Y-%m-%d"),
                     "status": "In transit" if s.kind == "transfer" else "Manufacturer dispatch",
                     "counterpart": s.source_id if isinstance(s.source_id, str) and s.source_id.startswith("WH") else "Manufacturer"})
    so = recent_t[recent_t.source_id == w["id"]].sort_values("transfer_date", ascending=False).head(3)
    for t in so.itertuples():
        rows.append({"id": t.transfer_id, "direction": "OUT", "medicine": t.medicine, "quantity": int(t.quantity),
                     "date": t.transfer_date.strftime("%Y-%m-%d"), "status": "Dispatched",
                     "counterpart": t.destination_id})
    ship_plan[w["id"]] = rows

# ------------------------------------------------- transfer recommendations
last3 = transfers[transfers.transfer_date >= CUTOFF - pd.Timedelta(days=2)].copy()
last3["src_days"] = [by_id[s]["med"][m][1] for s, m in zip(last3.source_id, last3.medicine)]
last3["dst_days"] = [by_id[d]["med"][m][1] for d, m in zip(last3.destination_id, last3.medicine)]
ok = last3[last3.status == "executed_in_simulation"].sort_values("quantity", ascending=False)
blk = last3[last3.status == "blocked"].sort_values("proposed_qty", ascending=False)
ok = ok.drop_duplicates("destination_id").sort_values("dst_days")
picked = pd.concat([ok.head(2), ok.iloc[len(ok)//2:len(ok)//2+2], ok.tail(2), blk.head(2)])
recs = []
for i, t in enumerate(picked.itertuples()):
    qty = int(t.proposed_qty)
    blocked = t.status == "blocked"
    stale = (CUTOFF - t.stock_snapshot_date).days > 2
    late = t.lead_days > 3
    pr = "high" if t.dst_days <= 1 else "medium" if t.dst_days <= 4 else "low"
    s, d = by_id[t.source_id], by_id[t.destination_id]
    reason = (f"{d['label']} ({t.destination_id}) has about {t.dst_days:g} days of {t.medicine} cover. "
              f"{s['label']} ({t.source_id}) is the proposed donor, {round(t.distance_km)} km away "
              f"with a {t.lead_days}-day lead time.")
    if blocked:
        reason += " The dataset heuristic blocked this proposal: donor stock, receiver need or reserved capacity check failed."
    recs.append({
        "id": t.transfer_id, "sourceWarehouseId": t.source_id, "destinationWarehouseId": t.destination_id,
        "medicine": t.medicine, "quantity": qty, "priority": pr,
        "estimatedArrival": t.expected_arrival_date.strftime("%d %b %Y"),
        "reviewDue": ["Today · 11:30", "Today · 13:00", "Today · 15:15", "Tomorrow · 10:00"][i % 4],
        "status": "pending", "origin": "dataset",
        "reason": reason, "distanceKm": round(t.distance_km), "leadDays": int(t.lead_days),
        "transportCost": round(t.transport_cost) if not blocked else round(50 + 0.05 * t.distance_km * qty),
        "forecastRun": f"fc-{fc_ref:%Y%m%d}", "stockSnapshot": t.stock_snapshot_date.strftime("%d %b %Y"),
        "checks": {"stockProtection": not blocked, "arrivalTiming": not late, "forecastValidity": not stale},
    })

# ---------------------------------------------------------- hoarding alerts
# Aligned need = coverage_days x 28-day reported demand rate - inventory position.
dd = demand.sort_values("sim_date")
recent_req = reqs[(reqs.request_date > CUTOFF - pd.Timedelta(days=150)) & (reqs.requested_qty > 0)].copy()
dem_i = dd.set_index(["warehouse_id", "medicine"]).sort_index()
needs = []
for q in recent_req.itertuples():
    s = dem_i.loc[(q.warehouse_id, q.medicine)]
    s = s[(s.sim_date < q.request_date) & (s.sim_date >= q.request_date - pd.Timedelta(days=28)) & (s.available_date <= q.request_date)]
    rate = s.reported_demand_units.mean()
    needs.append(q.coverage_days * rate - q.inventory_position_at_request if rate == rate else np.nan)
recent_req["need"] = needs
recent_req = recent_req[recent_req.need > 50]
recent_req["ratio"] = recent_req.requested_qty / recent_req.need
recent_req["fill"] = recent_req.allocated_qty / recent_req.requested_qty
recent_req = recent_req.sort_values("request_date")

# Series-level persistent excess: mean ratio of the last 4 requests (~8 weeks).
series = (recent_req.groupby(["warehouse_id", "medicine"])
          .apply(lambda g: pd.Series({"r4": g.ratio.tail(4).mean(), "n": len(g),
                                      "above": int((g.ratio.tail(6) > 1.05).sum()), "last": g.iloc[-1]}),
                 include_groups=False))
series = series[series.n >= 3]
series["pct"] = series.r4.rank(pct=True)
top = series.sort_values("r4", ascending=False).head(18)
alerts = []
for (wid, medn), srow in top.iterrows():
    q = srow["last"]
    hist = recent_req[(recent_req.warehouse_id == wid) & (recent_req.medicine == medn)]
    peers = series.xs(medn, level="medicine").drop(index=wid, errors="ignore")
    peer_med = float(peers.r4.median())
    sev = "high" if srow.pct >= 0.95 else "medium"
    score = round(min(0.99, 0.35 + 0.65 * srow.pct ** 3), 2)
    trend = [int(round(100 * v)) for v in hist.ratio.tail(7)]
    trend = [100] * (7 - len(trend)) + trend
    w = by_id[wid]
    excess_units = int((hist.requested_qty - hist.need).tail(4).clip(lower=0).sum())
    alerts.append({
        "id": f"ALT-{q.request_id[-5:]}", "alertDate": q.request_date.strftime("%Y-%m-%d"),
        "warehouseId": wid, "medicine": medn,
        "suspicionScore": score, "severity": sev, "predictedBehavior": "suspicious",
        "subtype": "persistent_excess" if srow.above >= 4 else "short_spike",
        "modelVersion": "xgboost-risk (preview)", "status": "open",
        "description": (f"The last 4 requests averaged {(srow.r4 - 1) * 100:.0f}% above aligned need; "
                        f"the {medn} network median is {(peer_med - 1) * 100:+.0f}%."),
        "explanation": (f"Aligned need = coverage days x 28-day reported demand rate - inventory position. "
                        f"The latest request {q.request_id} asked for {int(q.requested_qty):,} units against a need of "
                        f"{int(q.need):,}. {int(srow.above)} of the last 6 requests were more than 5% above need. "
                        "Declared bulk orders, demand shifts and inbound timing should be checked before any conclusion."),
        "evidence": {
            "forecastDemand": int(q.need), "orderedQuantity": int(q.requested_qty),
            "safeOrderLimit": int(q.need * 1.05), "orderRatio": round(float(srow.r4), 2),
            "limitUsage": round(float(q.ratio), 2), "periodsAboveForecast": int(srow.above),
            "estimatedExcessUnits": excess_units, "peerGap": round(float(srow.r4 - peer_med), 2),
            "allocationFillRate": round(float(q.fill), 2), "seasonContext": "none",
            "period": f"{int(q.coverage_days)}-day request coverage",
            "coverageDays": int(q.coverage_days), "inventoryPosition": int(q.inventory_position_at_request),
            "requestId": q.request_id, "percentile": round(float(srow.pct) * 100, 1),
        },
        "trendIndex": trend, "baselineIndex": 100,
        "flagDates": [d.strftime("%Y-%m-%d") for d in hist[hist.ratio > 1.05].request_date.tail(4)],
        "city": w["city"], "province": w["province"],
    })
alerts.sort(key=lambda a: (-a["suspicionScore"]))
alerts = alerts[:18]

# --------------------------------------------------------------- reports
months = pd.period_range((CUTOFF - pd.DateOffset(months=5)).to_period("M"), CUTOFF.to_period("M"), freq="M")
tm = transfers[transfers.transfer_date.dt.to_period("M").isin(months)]
monthly = []
for p in months:
    t = tm[tm.transfer_date.dt.to_period("M") == p]
    rq = reqs[reqs.request_date.dt.to_period("M") == p]
    fill = rq.allocated_qty.sum() / max(1, rq.requested_qty.sum())
    monthly.append({"month": p.strftime("%b %y"), "transfers": int((t.status == "executed_in_simulation").sum()),
                    "blocked": int((t.status == "blocked").sum()), "units": int(t.quantity.sum()),
                    "requests": int((rq.requested_qty > 0).sum()), "fillRate": round(100 * fill, 1)})

def region_cov(region):
    ws = [w for w in warehouses if w["province"] == region]
    stock = sum(sum(w["med"][m][0] for m in MEDS) for w in ws)
    rate = sum(sum(w["detail"][m]["dailyRate"] or 0 for m in MEDS) for w in ws)
    return {"city": region, "warehouses": len(ws), "coverage": round(stock / rate, 1) if rate else 0}

regions = [region_cov(p) for p in ["Punjab", "Khyber Pakhtunkhwa", "Islamabad Capital Territory", "Azad Kashmir",
                                    "Gilgit-Baltistan", "Sindh", "Balochistan"]]

per = {}
for days in (7, 30, 90):
    t = transfers[transfers.transfer_date > CUTOFF - pd.Timedelta(days=days)]
    rq = reqs[(reqs.request_date > CUTOFF - pd.Timedelta(days=days)) & (reqs.requested_qty > 0)]
    per[str(days)] = {"completed": int((t.status == "executed_in_simulation").sum()),
                      "blocked": int((t.status == "blocked").sum()),
                      "units": int(t.quantity.sum()),
                      "requests": int(len(rq)),
                      "fillRate": round(100 * rq.allocated_qty.sum() / max(1, rq.requested_qty.sum()), 1)}

hist = []
ht = transfers[transfers.transfer_date > CUTOFF - pd.Timedelta(days=4)].sort_values("transfer_date", ascending=False).head(40)
for t in ht.itertuples():
    hist.append({"id": t.transfer_id, "type": "Transfer",
                 "route": f"{city_of[t.source_id]} ({t.source_id}) → {city_of[t.destination_id]} ({t.destination_id})",
                 "city": city_of[t.source_id], "province": by_id[t.source_id]["province"], "medicine": t.medicine,
                 "detail": f"{int(t.quantity or t.proposed_qty):,} units · {round(t.distance_km)} km",
                 "date": t.transfer_date.strftime("%d %b %Y"),
                 "status": "Completed" if t.status == "executed_in_simulation" else "Rejected"})
hr = reqs[(reqs.request_date > CUTOFF - pd.Timedelta(days=4)) & (reqs.requested_qty > 0)].sort_values("request_date", ascending=False).head(25)
for q in hr.itertuples():
    hist.append({"id": q.request_id, "type": "Procurement request",
                 "route": f"{city_of[q.warehouse_id]} · {q.warehouse_id}", "city": city_of[q.warehouse_id],
                 "province": by_id[q.warehouse_id]["province"], "medicine": q.medicine,
                 "detail": f"{int(q.requested_qty):,} requested · {int(q.allocated_qty):,} allocated",
                 "date": q.request_date.strftime("%d %b %Y"),
                 "status": "Completed" if q.allocation_status == "full" else "Pending"})
hist.sort(key=lambda h: pd.Timestamp(h["date"]), reverse=True)

out = {
    "source": "NexusFlow_Shared_Dataset_seed42_ordering_v2 / seed42",
    "snapshot": CUTOFF.strftime("%Y-%m-%d"),
    "forecastReference": fc_ref.strftime("%Y-%m-%d"),
    "weeks": [d.strftime("%Y-%m-%d") for d in weeks],
    "medicines": MEDS,
    "warehouses": warehouses, "cities": cities, "links": links, "flows": flows,
    "shipments": ship_plan, "transfers": recs, "alerts": alerts,
    "reports": {"monthly": monthly, "regions": regions, "periods": per, "history": hist},
    "counts": {"warehouses": len(warehouses), "cities": len(cities), "series": len(warehouses) * 3,
               "provinces": len({w["province"] for w in warehouses}), "peerLinks": len(links)},
}
OUT.write_text("/* AUTO-GENERATED by scripts/build_network.py from the NexusFlow seed42 v2 dataset.\n"
               "   Operational and derived tables only (no truth/ files), cut at the snapshot date. */\n"
               "const NETWORK = " + json.dumps(out, separators=(",", ":")) + ";\nexport default NETWORK;\n")
print("ok", OUT.stat().st_size, "bytes;", len(warehouses), "wh", len(cities), "cities", len(links), "links",
      len(recs), "recs", len(alerts), "alerts")
