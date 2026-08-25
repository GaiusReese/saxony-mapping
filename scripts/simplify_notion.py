#!/usr/bin/env python3
"""Simplify the live Lounge Admin Notion workspace for non-technical admins."""

from __future__ import annotations

import os
import sys
import time
from datetime import date

import requests

API = "2022-06-28"
KNOWN = {
    "home": "3c282744-dcba-8105-9b17-f5fd885d19d9",
    "tonight": "3c282744-dcba-8142-87e8-d4c087f952be",
    "floor_map": "3c282744-dcba-81e8-b0b1-c4193fc7abed",
    "seats_db": "3c282744-dcba-810a-af05-e3bb52251a5d",
    "reservations_db": "3c282744-dcba-810c-ae74-f0736f64aadc",
    "incidents_db": "3c282744-dcba-810e-9f8a-d8c8a8d8e8f0",  # resolved at runtime
}


def die(msg: str) -> None:
    print(f"ERROR: {msg}", file=sys.stderr)
    sys.exit(1)


class Notion:
    def __init__(self, token: str):
        self.h = {
            "Authorization": f"Bearer {token}",
            "Content-Type": "application/json",
            "Notion-Version": API,
        }

    def call(self, method: str, path: str, **kwargs):
        r = requests.request(
            method, f"https://api.notion.com/v1/{path}", headers=self.h, timeout=60, **kwargs
        )
        if r.status_code >= 400:
            raise RuntimeError(f"{method} {path} {r.status_code}: {r.text[:700]}")
        time.sleep(0.3)
        return r.json() if r.text else {}

    def search_db(self, title: str) -> str | None:
        for item in self.call("POST", "search", json={"query": title, "page_size": 20})[
            "results"
        ]:
            if item.get("object") != "database":
                continue
            t = "".join(x.get("plain_text", "") for x in item.get("title", []))
            if t == title or title in t:
                return item["id"]
        return None

    def rename_db(self, db_id: str, new_title: str) -> None:
        self.call("PATCH", f"databases/{db_id}", json={"title": rich(new_title)})
        print(f"✓ renamed database → {new_title}")

    def clear_blocks(self, page_id: str, keep_databases: bool = True) -> None:
        cursor = None
        while True:
            path = f"blocks/{page_id}/children?page_size=100"
            if cursor:
                path += f"&start_cursor={cursor}"
            res = self.call("GET", path)
            for b in res["results"]:
                if keep_databases and b.get("type") in ("child_database", "child_page"):
                    continue
                self.call("DELETE", f"blocks/{b['id']}")
            if not res.get("has_more"):
                break
            cursor = res.get("next_cursor")

    def append(self, page_id: str, children: list[dict]) -> None:
        for i in range(0, len(children), 100):
            self.call(
                "PATCH",
                f"blocks/{page_id}/children",
                json={"children": children[i : i + 100]},
            )


def rich(text: str) -> list[dict]:
    return [{"type": "text", "text": {"content": str(text)[:2000]}}]


def heading(text: str, level: int = 2) -> dict:
    key = {1: "heading_1", 2: "heading_2", 3: "heading_3"}[level]
    return {"object": "block", "type": key, key: {"rich_text": rich(text)}}


def para(text: str) -> dict:
    return {"object": "block", "type": "paragraph", "paragraph": {"rich_text": rich(text)}}


def bullet(text: str) -> dict:
    return {
        "object": "block",
        "type": "bulleted_list_item",
        "bulleted_list_item": {"rich_text": rich(text)},
    }


def todo(text: str, checked: bool = False) -> dict:
    return {
        "object": "block",
        "type": "to_do",
        "to_do": {"rich_text": rich(text), "checked": checked},
    }


def callout(text: str, emoji: str = "💡") -> dict:
    return {
        "object": "block",
        "type": "callout",
        "callout": {"rich_text": rich(text), "icon": {"type": "emoji", "emoji": emoji}},
    }


def divider() -> dict:
    return {"object": "block", "type": "divider", "divider": {}}


def main() -> None:
    token = os.environ.get("NOTION_TOKEN", "").strip()
    if not token:
        die("Set NOTION_TOKEN")

    n = Notion(token)
    today = date.today().strftime("%A, %b %d")  # e.g. Thursday, Aug 20

    # Resolve DB ids by current or new names
    seats = n.search_db("Floor Seats") or n.search_db("Seats / Tables") or KNOWN["seats_db"]
    guests_list = (
        n.search_db("Guest List")
        or n.search_db("Reservations")
        or KNOWN["reservations_db"]
    )
    shifts = n.search_db("Who's Working") or n.search_db("Shift Schedule")
    issues = n.search_db("Issues Log") or n.search_db("Incidents")

    if seats:
        n.rename_db(seats, "Floor Seats")
        # Friendlier seat statuses
        n.call(
            "PATCH",
            f"databases/{seats}",
            json={
                "properties": {
                    "Status": {
                        "select": {
                            "options": [
                                {"name": "Available", "color": "green"},
                                {"name": "Reserved", "color": "yellow"},
                                {"name": "Occupied", "color": "blue"},
                                {"name": "Out of order", "color": "red"},
                            ]
                        }
                    }
                }
            },
        )
        # migrate old values
        mapping = {
            "Open": "Available",
            "Hold": "Reserved",
            "Seated": "Occupied",
            "Closed": "Available",
            "OOS": "Out of order",
        }
        cursor = None
        while True:
            body = {"page_size": 100}
            if cursor:
                body["start_cursor"] = cursor
            res = n.call("POST", f"databases/{seats}/query", json=body)
            for row in res["results"]:
                sel = (row["properties"].get("Status") or {}).get("select") or {}
                old = sel.get("name")
                new = mapping.get(old)
                if new and new != old:
                    n.call(
                        "PATCH",
                        f'pages/{row["id"]}',
                        json={"properties": {"Status": {"select": {"name": new}}}},
                    )
            if not res.get("has_more"):
                break
            cursor = res.get("next_cursor")
        print("✓ seat statuses simplified")

    if guests_list:
        n.rename_db(guests_list, "Guest List")
        n.call(
            "PATCH",
            f"databases/{guests_list}",
            json={
                "properties": {
                    "Status": {
                        "select": {
                            "options": [
                                {"name": "New request", "color": "gray"},
                                {"name": "Confirmed", "color": "green"},
                                {"name": "Arrived", "color": "blue"},
                                {"name": "Done", "color": "default"},
                                {"name": "Cancelled", "color": "red"},
                                {"name": "Waitlist", "color": "yellow"},
                            ]
                        }
                    }
                }
            },
        )
        res_map = {
            "Inquiry": "New request",
            "Tentative": "New request",
            "Confirmed": "Confirmed",
            "Seated": "Arrived",
            "Completed": "Done",
            "No-show": "Cancelled",
            "Cancelled": "Cancelled",
            "Waitlist": "Waitlist",
        }
        cursor = None
        while True:
            body = {"page_size": 100}
            if cursor:
                body["start_cursor"] = cursor
            res = n.call("POST", f"databases/{guests_list}/query", json=body)
            for row in res["results"]:
                sel = (row["properties"].get("Status") or {}).get("select") or {}
                old = sel.get("name")
                new = res_map.get(old)
                if new and new != old:
                    n.call(
                        "PATCH",
                        f'pages/{row["id"]}',
                        json={"properties": {"Status": {"select": {"name": new}}}},
                    )
            if not res.get("has_more"):
                break
            cursor = res.get("next_cursor")
        print("✓ guest list statuses simplified")

    if shifts:
        n.rename_db(shifts, "Who's Working")
    if issues:
        n.rename_db(issues, "Issues Log")

    home = KNOWN["home"]
    tonight = KNOWN["tonight"]
    floor_map = KNOWN["floor_map"]

    # --- Simple Home ---
    n.clear_blocks(home, keep_databases=True)
    n.append(
        home,
        [
            callout(
                f"Welcome. Start here every service night ({today}). "
                "Only 2 pages matter for hosts: Tonight + Floor Seats.",
                "🏠",
            ),
            heading("Start here (3 steps)", 2),
            bullet("Open **Tonight** — see who's coming and the short checklist"),
            bullet("Open **Floor Seats** (inside Tonight) — tap a seat, set Available → Reserved → Occupied"),
            bullet("Add a guest with **+ New** on Guest List when someone books or walks in"),
            divider(),
            heading("Quick links", 2),
            para("👉 Tonight — run the floor"),
            para("👉 Floor Map — upload your seating chart image"),
            para("👉 Guest List — all bookings"),
            divider(),
            heading("Owners only (ignore unless you're a partner)", 3),
            bullet("Admin Hub — decisions & tasks"),
            bullet("Finance · Inventory · Compliance — weekly back-office"),
            divider(),
            callout(
                "Tip: Don't worry about every database. Hosts only need Tonight + Guest List + Floor Seats.",
                "✅",
            ),
        ],
    )
    print("✓ Home simplified")

    # --- Simple Tonight ---
    n.clear_blocks(tonight, keep_databases=True)
    n.append(
        tonight,
        [
            callout("Doors 10:00pm · Use this page during service.", "📅"),
            heading("Before doors (5 checks)", 2),
            todo("Room looks ready (lights, restrooms, rope)"),
            todo("Guest List reviewed — names + party sizes"),
            todo("Floor Seats show who's reserved (yellow = Reserved)"),
            todo("Door team knows dress code"),
            todo("Security briefed"),
            divider(),
            heading("During service", 2),
            bullet("Guest arrives → find them on **Guest List** → mark **Arrived**"),
            bullet("Assign seat on **Floor Seats** → set seat to **Occupied**"),
            bullet("Problem? Add a row in **Issues Log** (one sentence, that's it)"),
            divider(),
            heading("Seat codes (from your map)", 2),
            bullet("Bar stools: B1–B14"),
            bullet("Left side: 11, 12, 13, 14"),
            bullet("Right lounge: 21, 22, 23, 24"),
            bullet("Private: P1 (manager approval only)"),
            divider(),
            heading("Notes tonight", 2),
            para("Type here: waitlist, comps, anything the next shift needs to know."),
            divider(),
            heading("What's below this page", 3),
            para(
                "You'll see 3 tables: **Floor Seats**, **Guest List**, and **Issues Log**. "
                "That's all hosts need."
            ),
        ],
    )
    print("✓ Tonight simplified")

    # --- Simple Floor Map ---
    n.clear_blocks(floor_map, keep_databases=False)
    n.append(
        floor_map,
        [
            callout("Drag your floor plan image here (one time setup).", "🗺️"),
            heading("How to read the map", 2),
            bullet("Gold dots = seats you can assign"),
            bullet("Bar = B1–B14 around the U-bar"),
            bullet("Left wall = 11–14"),
            bullet("Right side = 21–24 and private P1"),
            divider(),
            heading("When a guest sits", 2),
            bullet("Find their seat code on Floor Seats"),
            bullet("Change status: Available → Reserved (when booked) → Occupied (when seated)"),
        ],
    )
    print("✓ Floor Map simplified")

    # Create or refresh Start Here page under home
    start_id = None
    for item in n.call("POST", "search", json={"query": "Start Here", "page_size": 5})[
        "results"
    ]:
        if item.get("object") != "page":
            continue
        title = ""
        for v in (item.get("properties") or {}).values():
            if v.get("type") == "title":
                title = "".join(t.get("plain_text", "") for t in v.get("title", []))
        if title == "Start Here":
            start_id = item["id"]
            break

    start_body = [
        callout("New admin? Read this once. Then bookmark **Tonight**.", "👋"),
        heading("What you actually use", 2),
        bullet("**Tonight** — every Thu/Fri/Sat"),
        bullet("**Guest List** — add/edit bookings"),
        bullet("**Floor Seats** — who's sitting where"),
        divider(),
        heading("What you can ignore", 2),
        bullet("Compliance, Inventory, Finance — owners handle weekly"),
        bullet("Tasks / Admin Hub — partners only"),
        divider(),
        heading("Need help?", 2),
        bullet("Can't find a guest? Search Guest List by name"),
        bullet("Double-booked seat? Set one to Available"),
        bullet("VIP at P1? Ask floor manager first"),
    ]
    if start_id:
        n.clear_blocks(start_id, keep_databases=False)
        n.append(start_id, start_body)
    else:
        page = n.call(
            "POST",
            "pages",
            json={
                "parent": {"page_id": home},
                "properties": {"title": {"title": rich("Start Here")}},
                "children": start_body,
            },
        )
        start_id = page["id"]
    print("✓ Start Here page ready")

    print("\nDone. Tell admins: open Home → Tonight. Ignore everything else unless you're an owner.")


if __name__ == "__main__":
    main()
