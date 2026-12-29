#!/usr/bin/env python3
"""Independent quantitative verification using only the Python 3 standard library.

Reads the source dataset, browser observations, and manually recorded expectations.
Does not import or execute the website's JavaScript.
"""
import json
import re
import struct
import sys
from datetime import date, timedelta
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
checks = []


def check(name, actual, expected):
    passed = actual == expected
    checks.append({"name": name, "passed": passed, "actual": actual, "expected": expected})
    print(("PASS " if passed else "FAIL ") + name +
          ("" if passed else "\n  actual: %r\n  expected: %r" % (actual, expected)))
    return passed


def money(n):
    n = Decimal(str(n))
    if n == n.to_integral_value():
        return "¥{:,.0f}".format(n)
    return "¥{:,.2f}".format(n)


def display_date(d):
    return d.isoformat().replace("-", ".")


def main():
    trips = json.loads((ROOT / "assets/trips.json").read_text(encoding="utf-8"))
    obs = json.loads((ROOT / "verification/observed.json").read_text(encoding="utf-8"))
    manual_text = (ROOT / "verification/manual-calculations.md").read_text(encoding="utf-8")
    by_id = {t["trip_id"]: t for t in trips}
    manual = {}
    for name, ids in re.findall(r"<!--\s*([\w-]+):\s*(.*?)-->", manual_text):
        manual[name] = [x.strip() for x in ids.split(",") if x.strip()]

    check("unique trip identifiers", len(by_id), len(trips))
    for t in trips:
        required = {"trip_id", "destination", "start_date", "days", "price", "seats"}
        check(t["trip_id"] + " required fields", sorted(required - set(t)), [])
        check(t["trip_id"] + " itinerary day count", [x["day"] for x in t["itinerary"]],
              list(range(1, t["days"] + 1)))

    # These cases are recorded after the two booking submissions and one cancellation.
    # Browser test sequence: +2, +1, then cancel the +2 booking of TR-376-02.
    after = {t["trip_id"]: t["seats"] for t in trips}
    after["TR-376-02"] -= 1

    for name, case in obs["cases"].items():
        f = case["filters"]
        selected = []
        for index, t in enumerate(trips):
            day = date.fromisoformat(t["start_date"])
            price = Decimal(str(t["price"]))
            conditions = [
                not f.get("destination") or t["destination"] == f["destination"],
                "from" not in f or day >= date.fromisoformat(f["from"]),
                "to" not in f or day <= date.fromisoformat(f["to"]),
                "min" not in f or price >= Decimal(str(f["min"])),
                "max" not in f or price <= Decimal(str(f["max"])),
            ]
            if all(conditions):
                selected.append((index, t))
        sort = f.get("sort", "default")
        if sort == "date":
            selected.sort(key=lambda x: (x[1]["start_date"], x[0]))
        elif sort == "price-asc":
            selected.sort(key=lambda x: (x[1]["price"], x[0]))
        elif sort == "price-desc":
            selected.sort(key=lambda x: (-x[1]["price"], x[0]))
        expected = [t for _, t in selected]
        ids = [t["trip_id"] for t in expected]
        inventory = after if name == "reset" or name.startswith("sort-") else {
            t["trip_id"]: t["seats"] for t in trips}
        check(name + " filtered identifiers", case["ids"], ids)
        check(name + " result count", case["count"], len(expected))
        check(name + " remaining seats sum", case["seats"],
              sum(inventory[t["trip_id"]] for t in expected))
        if expected:
            prices = [t["price"] for t in expected]
            lo, hi = min(prices), max(prices)
            summary = money(lo) if lo == hi else money(lo) + " – " + money(hi)
        else:
            summary = "—"
        check(name + " price range", case["priceSummary"], summary)
        cards = []
        for t in expected:
            n = inventory[t["trip_id"]]
            cards.append({
                "id": t["trip_id"],
                "destination": t["destination"],
                "duration": "一日游" if t["days"] == 1 else "%d天%d晚" % (t["days"], t["days"] - 1),
                "date": t["start_date"],
                "price": money(t["price"]),
                "seats": "已满员" if n == 0 else ("仅剩 %d 位" % n if n <= 3 else "剩余 %d 位" % n),
            })
        check(name + " card contents", case["cards"], cards)
        if name in manual:
            check(name + " manual identifiers", case["ids"], manual[name])

    required_cases = {
        "initial", "destination", "destination-other", "date", "date-from-only",
        "date-to-only", "price", "price-min-only", "price-max-only", "combo-a",
        "combo-b", "empty", "reset", "sort-date", "sort-price-asc", "sort-price-desc"
    }
    check("all filter cases recorded", sorted(required_cases - set(obs["cases"])), [])
    check("all manual cases observed", sorted(set(manual) - set(obs["cases"])), [])
    check("destinations derived from data", obs["destinations"],
          list(dict.fromkeys(t["destination"] for t in trips)))
    check("initial total seats", obs["cases"]["initial"]["seats"], 56)
    check("initial trip count", obs["cases"]["initial"]["count"], 12)

    t = by_id["TR-376-01"]
    start = date.fromisoformat(t["start_date"])
    end = start + timedelta(days=t["days"] - 1)
    check("detail identifier", obs["detail"]["id"], t["trip_id"])
    check("detail start date", obs["detail"]["facts"][0], display_date(start))
    check("detail end date", obs["detail"]["facts"][1], display_date(end))
    check("detail end date manual", obs["detail"]["facts"][1], "2027.03.08")
    check("detail daily itinerary", obs["detail"]["days"], [
        {"date": "第 %d 天 · %s" % (i + 1, display_date(start + timedelta(days=i))),
         "description": item["description"]}
        for i, item in enumerate(t["itinerary"])
    ])

    b = obs["bookings"]
    t = by_id["TR-376-02"]
    unit = Decimal(str(t["price"]))
    # stage -> list of (travelers, status)
    stages = {
        "rejected": [],
        "success": [(2, "submitted")],
        "rejectedAgain": [(2, "submitted")],
        "exact": [(2, "submitted"), (1, "submitted")],
        "reloaded": [(2, "submitted"), (1, "submitted")],
        "cancelled": [(2, "cancelled"), (1, "submitted")],
    }
    for stage, entries in stages.items():
        state = b[stage]
        remaining = t["seats"] - sum(n for n, status in entries if status == "submitted")
        expected_records = [
            {"travelers": n, "total": int(unit * n), "status": status, "trip_id": t["trip_id"]}
            for n, status in entries
        ]
        actual_records = [
            {k: record[k] for k in ("travelers", "total", "status", "trip_id")}
            for record in state["stored"]
        ]
        check(stage + " stored bookings", actual_records, expected_records)
        check(stage + " displayed booking records",
              [{"total": r["total"], "status": r["status"]} for r in state["records"]],
              [{"total": money(r["total"]), "status": "已提交" if r["status"] == "submitted" else "已取消"}
               for r in reversed(expected_records)])
        check(stage + " active booking count", state["navCount"],
              sum(status == "submitted" for _, status in entries))
        if stage != "cancelled":
            check(stage + " detail remaining seats", int(state["seats"]), remaining)
        else:
            displayed = "仅剩 %d 位" % remaining if remaining <= 3 else "剩余 %d 位" % remaining
            check(stage + " card remaining seats", state["cardSeats"], displayed)

    check("booking preview total", obs["previewTotal"], money(unit * 2))
    check("booking manual total", b["success"]["stored"][0]["total"], 3960)
    for stage in ("rejected", "rejectedAgain"):
        check(stage + " rejection message", "超过剩余名额" in b[stage]["message"], True)
    for stage in ("success", "exact"):
        check(stage + " success message", "已提交" in b[stage]["message"], True)
    check("invalid traveler attempts", len(obs["invalidTravelers"]), 4)
    for item in obs["invalidTravelers"]:
        check("invalid travelers " + repr(item["value"]), item["count"], 0)
        check("invalid travelers message " + repr(item["value"]), bool(item["message"]), True)

    required_files = [
        "README.md", "brief/原始需求.md", "assets/reference.png", "assets/trips.json",
        "app/index.html", "app/app.js", "app/styles.css", "rubric.md",
        "SOURCES.md", "BUILD.md", "LICENSE"
    ]
    for name in required_files:
        p = ROOT / name
        check("file exists: " + name, p.is_file() and p.stat().st_size > 0, True)

    for name in ["assets/reference.png"] + obs["screenshots"]:
        p = ROOT / name
        ok = False
        if p.is_file():
            header = p.read_bytes()[:24]
            if header[:8] == b"\x89PNG\r\n\x1a\n":
                w, h = struct.unpack(">II", header[16:24])
                ok = w > 0 and h > 0
        check("valid PNG: " + name, ok, True)

    check("browser tests present", len(obs["tests"]) >= 18, True)
    for name, result in obs["tests"].items():
        check("browser test: " + name, result["passed"], True)

    failures = [c for c in checks if not c["passed"]]
    print("\n%d checks, %d passed, %d failed" % (len(checks), len(checks) - len(failures), len(failures)))
    return 1 if failures else 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (KeyError, FileNotFoundError, ValueError) as exc:
        print("Verification could not complete: %r" % (exc,), file=sys.stderr)
        sys.exit(1)
