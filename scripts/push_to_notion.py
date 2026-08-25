#!/usr/bin/env python3
"""
Push the Lounge Admin workspace into the Notion app via the Notion API.

Required env:
  NOTION_TOKEN          Internal integration secret (ntn_... or secret_...)
  NOTION_PARENT_PAGE_ID Page ID (or full Notion URL) shared with the integration

Optional:
  NOTION_DRY_RUN=1      Print planned actions only
"""

from __future__ import annotations

import csv
import os
import re
import sys
import time
from pathlib import Path

from notion_client import Client
from notion_client.errors import APIResponseError

ROOT = Path(__file__).resolve().parents[1]
IMPORTS = ROOT / "notion-workspace" / "imports"
OUT = ROOT / "notion-workspace" / ".last-push.json"

API_VERSION = "2022-06-28"


def die(msg: str) -> None:
    print(f"ERROR: {msg}", file=sys.stderr)
    sys.exit(1)


def parse_page_id(value: str) -> str:
    value = value.strip()
    # URL forms: https://www.notion.so/Workspace-Name-32hex or .../32hex?v=
    m = re.search(r"([0-9a-fA-F]{32})", value.replace("-", ""))
    if m:
        raw = m.group(1).lower()
        return f"{raw[0:8]}-{raw[8:12]}-{raw[12:16]}-{raw[16:20]}-{raw[20:32]}"
    # already dashed uuid
    m = re.match(
        r"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
        value,
    )
    if m:
        return value.lower()
    die(f"Could not parse Notion page id from: {value}")


def rich(text: str) -> list[dict]:
    return [{"type": "text", "text": {"content": text[:2000]}}]


def title_prop(text: str) -> dict:
    return {"title": rich(text)}


def select(name: str | None) -> dict | None:
    if not name:
        return None
    return {"select": {"name": name}}


def multi_select(names: str) -> dict:
    parts = [p.strip() for p in names.split(",") if p.strip()]
    return {"multi_select": [{"name": p} for p in parts]}


def number(val: str) -> dict | None:
    if val is None or str(val).strip() == "":
        return None
    return {"number": float(val)}


def checkbox(val: str) -> dict:
    return {"checkbox": str(val).strip().lower() in {"1", "true", "yes", "y"}}


def email(val: str) -> dict | None:
    if not val:
        return None
    return {"email": val}


def phone(val: str) -> dict | None:
    if not val:
        return None
    return {"phone_number": val}


def text(val: str) -> dict | None:
    if not val:
        return None
    return {"rich_text": rich(val)}


def heading(text_value: str, level: int = 2) -> dict:
    key = {1: "heading_1", 2: "heading_2", 3: "heading_3"}[level]
    return {
        "object": "block",
        "type": key,
        key: {"rich_text": rich(text_value)},
    }


def paragraph(text_value: str) -> dict:
    return {
        "object": "block",
        "type": "paragraph",
        "paragraph": {"rich_text": rich(text_value)},
    }


def bulleted(text_value: str) -> dict:
    return {
        "object": "block",
        "type": "bulleted_list_item",
        "bulleted_list_item": {"rich_text": rich(text_value)},
    }


def to_do(text_value: str, checked: bool = False) -> dict:
    return {
        "object": "block",
        "type": "to_do",
        "to_do": {"rich_text": rich(text_value), "checked": checked},
    }


def callout(text_value: str, emoji: str = "📍") -> dict:
    return {
        "object": "block",
        "type": "callout",
        "callout": {
            "rich_text": rich(text_value),
            "icon": {"type": "emoji", "emoji": emoji},
        },
    }


def throttle() -> None:
    time.sleep(0.35)


class Pusher:
    def __init__(self, token: str, parent_page_id: str, dry_run: bool = False):
        self.notion = Client(auth=token, notion_version=API_VERSION)
        self.parent = parent_page_id
        self.dry_run = dry_run
        self.ids: dict[str, str] = {}

    def create_page(self, parent_id: str, title: str, children: list[dict] | None = None) -> str:
        if self.dry_run:
            print(f"[dry-run] page: {title}")
            return f"dry-{title}"
        kwargs = {
            "parent": {"page_id": parent_id},
            "properties": {"title": title_prop(title)},
        }
        if children:
            kwargs["children"] = children[:100]
        page = self.notion.pages.create(**kwargs)
        throttle()
        # append remaining children
        if children and len(children) > 100:
            for i in range(100, len(children), 100):
                self.notion.blocks.children.append(
                    block_id=page["id"], children=children[i : i + 100]
                )
                throttle()
        print(f"✓ page: {title}")
        return page["id"]

    def create_database(self, parent_id: str, title: str, properties: dict) -> str:
        if self.dry_run:
            print(f"[dry-run] database: {title}")
            return f"dry-db-{title}"
        db = self.notion.databases.create(
            parent={"type": "page_id", "page_id": parent_id},
            title=rich(title),
            properties=properties,
        )
        throttle()
        print(f"✓ database: {title}")
        return db["id"]

    def create_row(self, database_id: str, properties: dict) -> str:
        if self.dry_run:
            return "dry-row"
        # drop None props
        clean = {k: v for k, v in properties.items() if v is not None}
        page = self.notion.pages.create(
            parent={"database_id": database_id}, properties=clean
        )
        throttle()
        return page["id"]

    def read_csv(self, name: str) -> list[dict]:
        path = IMPORTS / name
        with path.open(newline="", encoding="utf-8") as f:
            return list(csv.DictReader(f))

    def push(self) -> dict[str, str]:
        # Verify parent access
        if not self.dry_run:
            try:
                self.notion.pages.retrieve(self.parent)
            except APIResponseError as e:
                die(
                    f"Cannot access parent page ({e.code}). "
                    "Open the page in Notion → ••• → Connections → add your integration."
                )

        home = self.create_page(
            self.parent,
            "🏠 Lounge Admin — Command Center",
            [
                callout(
                    "Joint admin workspace for Miami lounge ops. "
                    "Tonight board + seats from floor map.",
                    "🍸",
                ),
                heading("Quick actions", 2),
                bulleted("New Reservation"),
                bulleted("Assign Seat"),
                bulleted("Log Incident"),
                bulleted("Start Night Close"),
                heading("How to use", 2),
                paragraph(
                    "Open Tonight for service. Use Seats / Tables board (by Zone) "
                    "with codes B1–B14, I1–I4, 21–24, P1. Upload your floor plan image "
                    "onto the Floor Map page."
                ),
            ],
        )
        self.ids["home"] = home

        tonight = self.create_page(
            home,
            "📅 Tonight",
            [
                heading("Pre-shift brief", 2),
                to_do("Room walk — lights, scent, restrooms, rope"),
                to_do("Reset seat Status → Open (except OOS)"),
                to_do("Mark Holds from confirmed reservations"),
                to_do("Glassware par OK"),
                to_do("Dress code reviewed with door"),
                to_do("Security briefing complete"),
                heading("Seat legend", 2),
                paragraph("Bar B1–B14 · Island I1–I4 · Lounge 21–24 · Private P1"),
                heading("Live floor notes", 2),
                paragraph(" "),
                heading("86 list", 2),
                paragraph(" "),
            ],
        )
        self.ids["tonight"] = tonight

        admin = self.create_page(
            home,
            "🧾 Admin Hub",
            [
                paragraph("Partner decisions, weekly sync, cross-team tasks."),
            ],
        )
        team = self.create_page(home, "👥 Team", [paragraph("Roster + shifts.")])
        inventory = self.create_page(home, "🍾 Inventory", [paragraph("Stock + POs.")])
        events = self.create_page(home, "🎉 Events & Talent", [paragraph("DJ / private nights.")])
        finance = self.create_page(home, "💵 Finance", [paragraph("Nightly closings + tips.")])
        compliance = self.create_page(
            home, "⚖️ Compliance (Miami)", [paragraph("Licenses + insurance tracker.")]
        )
        kb = self.create_page(
            home,
            "📚 Knowledge Base",
            [paragraph("SOPs + floor map legend.")],
        )
        self.create_page(home, "🗂 Archive", [paragraph("Old nights and deprecated docs.")])

        floor = self.create_page(
            kb,
            "🗺 Floor Map",
            [
                callout("Upload your navy/gold floor plan image at the top of this page.", "🖼️"),
                heading("Seat legend", 2),
                bulleted("Bar (U-bar stools): B1–B14 (14)"),
                bulleted("Island / Interior (left): I1–I4 (4)"),
                bulleted("Lounge (right): 21, 22, 23, 24 (4)"),
                bulleted("Private alcove: P1 (1)"),
                paragraph("Total: 23 assignable seats."),
                heading("Bar detail", 3),
                bulleted("Left rail: B1 (top) → B5 (bottom)"),
                bulleted("Bottom rail: B6 (left) → B9 (right)"),
                bulleted("Right rail: B10 (top) → B14 (bottom)"),
                heading("Assignment rules", 3),
                bulleted("P1 = Floor Lead+ only"),
                bulleted("Prefer filling Bar opens before breaking Lounge pairs"),
                bulleted("Seat Status: Open → Hold → Seated → Open"),
            ],
        )
        self.ids["floor_map"] = floor

        # --- Databases ---
        seats_db = self.create_database(
            tonight,
            "Seats / Tables",
            {
                "Seat": {"title": {}},
                "Zone": {
                    "select": {
                        "options": [
                            {"name": "Bar", "color": "yellow"},
                            {"name": "Island", "color": "blue"},
                            {"name": "Lounge", "color": "purple"},
                            {"name": "Private", "color": "red"},
                        ]
                    }
                },
                "Sort order": {"number": {}},
                "Capacity": {"number": {}},
                "Min spend": {"number": {}},
                "Status": {
                    "select": {
                        "options": [
                            {"name": "Open", "color": "green"},
                            {"name": "Hold", "color": "yellow"},
                            {"name": "Seated", "color": "blue"},
                            {"name": "Closed", "color": "gray"},
                            {"name": "OOS", "color": "red"},
                        ]
                    }
                },
                "VIP default": {"checkbox": {}},
                "Notes": {"rich_text": {}},
            },
        )
        self.ids["seats_db"] = seats_db

        for row in self.read_csv("seats-tables.csv"):
            self.create_row(
                seats_db,
                {
                    "Seat": title_prop(row["Seat"]),
                    "Zone": select(row["Zone"]),
                    "Sort order": number(row["Sort order"]),
                    "Capacity": number(row["Capacity"]),
                    "Min spend": number(row.get("Min spend", "")),
                    "Status": select(row["Status"]),
                    "VIP default": checkbox(row["VIP default"]),
                    "Notes": text(row.get("Notes", "")),
                },
            )
        print(f"✓ seeded {23} seats")

        people_db = self.create_database(
            team,
            "People Directory",
            {
                "Name": {"title": {}},
                "Role": {
                    "select": {
                        "options": [
                            {"name": n}
                            for n in [
                                "Partner",
                                "GM",
                                "Floor Lead",
                                "Host",
                                "Bar Lead",
                                "Bartender",
                                "Server",
                                "Barback",
                                "Security",
                                "Finance",
                                "Talent Buyer",
                                "Other",
                            ]
                        ]
                    }
                },
                "Status": {
                    "select": {
                        "options": [
                            {"name": "Active", "color": "green"},
                            {"name": "On leave", "color": "yellow"},
                            {"name": "Inactive", "color": "gray"},
                        ]
                    }
                },
                "Email": {"email": {}},
                "Phone": {"phone_number": {}},
                "Departments": {
                    "multi_select": {
                        "options": [
                            {"name": n}
                            for n in [
                                "Door",
                                "Floor",
                                "Bar",
                                "Admin",
                                "Finance",
                                "Talent",
                            ]
                        ]
                    }
                },
                "Notes": {"rich_text": {}},
            },
        )
        self.ids["people_db"] = people_db
        for row in self.read_csv("people-directory.csv"):
            self.create_row(
                people_db,
                {
                    "Name": title_prop(row["Name"]),
                    "Role": select(row["Role"]),
                    "Status": select(row["Status"]),
                    "Email": email(row.get("Email", "")),
                    "Phone": phone(row.get("Phone", "")),
                    "Departments": multi_select(row.get("Departments", "")),
                    "Notes": text(row.get("Notes", "")),
                },
            )

        vendors_db = self.create_database(
            inventory,
            "Vendors",
            {
                "Vendor": {"title": {}},
                "Category": {
                    "multi_select": {
                        "options": [
                            {"name": n}
                            for n in [
                                "Liquor",
                                "Wine",
                                "Produce",
                                "Dairy",
                                "Glassware",
                                "Uniforms",
                                "Pest",
                                "AV",
                                "Talent agency",
                                "Cleaning",
                                "Other",
                            ]
                        ]
                    }
                },
                "Status": {
                    "select": {
                        "options": [
                            {"name": "Preferred", "color": "green"},
                            {"name": "Active", "color": "blue"},
                            {"name": "Backup", "color": "yellow"},
                            {"name": "Inactive", "color": "gray"},
                        ]
                    }
                },
                "Contact name": {"rich_text": {}},
                "Email": {"email": {}},
                "Phone": {"phone_number": {}},
                "Payment terms": {
                    "select": {
                        "options": [
                            {"name": "COD"},
                            {"name": "Net 15"},
                            {"name": "Net 30"},
                            {"name": "On account"},
                        ]
                    }
                },
                "Order method": {
                    "select": {
                        "options": [
                            {"name": "Rep text"},
                            {"name": "Portal"},
                            {"name": "Email"},
                            {"name": "Phone"},
                            {"name": "Text"},
                        ]
                    }
                },
                "Notes": {"rich_text": {}},
            },
        )
        self.ids["vendors_db"] = vendors_db
        for row in self.read_csv("vendors.csv"):
            self.create_row(
                vendors_db,
                {
                    "Vendor": title_prop(row["Vendor"]),
                    "Category": multi_select(row.get("Category", "")),
                    "Status": select(row["Status"]),
                    "Contact name": text(row.get("Contact name", "")),
                    "Email": email(row.get("Email", "")),
                    "Phone": phone(row.get("Phone", "")),
                    "Payment terms": select(row.get("Payment terms")),
                    "Order method": select(row.get("Order method")),
                    "Notes": text(row.get("Notes", "")),
                },
            )

        inventory_db = self.create_database(
            inventory,
            "Inventory Items",
            {
                "Item": {"title": {}},
                "Category": {
                    "select": {
                        "options": [
                            {"name": n}
                            for n in [
                                "Spirits",
                                "Wine",
                                "Champagne",
                                "Beer",
                                "Mixer",
                                "Garnish",
                                "Glassware",
                                "Disposables",
                                "Merch",
                                "Other",
                            ]
                        ]
                    }
                },
                "Subcategory": {"rich_text": {}},
                "Unit": {
                    "select": {
                        "options": [
                            {"name": "Bottle"},
                            {"name": "Case"},
                            {"name": "Each"},
                            {"name": "Liter"},
                        ]
                    }
                },
                "On hand": {"number": {}},
                "Par": {"number": {}},
                "Reorder qty": {"number": {}},
                "Storage": {
                    "select": {
                        "options": [
                            {"name": "Main bar"},
                            {"name": "Back bar"},
                            {"name": "Storage cage"},
                            {"name": "Office"},
                            {"name": "Offsite"},
                        ]
                    }
                },
                "Status": {
                    "select": {
                        "options": [
                            {"name": "Active", "color": "green"},
                            {"name": "Seasonal", "color": "yellow"},
                            {"name": "Discontinued", "color": "gray"},
                            {"name": "86", "color": "red"},
                        ]
                    }
                },
                "Notes": {"rich_text": {}},
            },
        )
        self.ids["inventory_db"] = inventory_db
        for row in self.read_csv("inventory-items.csv"):
            self.create_row(
                inventory_db,
                {
                    "Item": title_prop(row["Item"]),
                    "Category": select(row["Category"]),
                    "Subcategory": text(row.get("Subcategory", "")),
                    "Unit": select(row["Unit"]),
                    "On hand": number(row["On hand"]),
                    "Par": number(row["Par"]),
                    "Reorder qty": number(row["Reorder qty"]),
                    "Storage": select(row["Storage"]),
                    "Status": select(row["Status"]),
                    "Notes": text(row.get("Notes", "")),
                },
            )

        guests_db = self.create_database(
            admin,
            "Guest Profiles",
            {
                "Name": {"title": {}},
                "Status": {
                    "select": {
                        "options": [
                            {"name": "Active", "color": "green"},
                            {"name": "VIP", "color": "yellow"},
                            {"name": "Watchlist", "color": "orange"},
                            {"name": "Banned", "color": "red"},
                        ]
                    }
                },
                "Phone": {"phone_number": {}},
                "Email": {"email": {}},
                "Source": {
                    "select": {
                        "options": [
                            {"name": "Hotel guest"},
                            {"name": "Local"},
                            {"name": "Influencer"},
                            {"name": "Partner"},
                            {"name": "Walk-in"},
                            {"name": "Private"},
                        ]
                    }
                },
                "Host notes": {"rich_text": {}},
            },
        )
        self.ids["guests_db"] = guests_db

        reservations_db = self.create_database(
            tonight,
            "Reservations",
            {
                "Reservation": {"title": {}},
                "Date": {"date": {}},
                "Arrival time": {"rich_text": {}},
                "Party size": {"number": {}},
                "Zone preference": {
                    "select": {
                        "options": [
                            {"name": "Bar"},
                            {"name": "Island"},
                            {"name": "Lounge"},
                            {"name": "Private"},
                            {"name": "Standing"},
                            {"name": "TBD"},
                        ]
                    }
                },
                "Seat(s)": {
                    "relation": {
                        "database_id": seats_db,
                        "single_property": {},
                    }
                },
                "Status": {
                    "select": {
                        "options": [
                            {"name": "Inquiry"},
                            {"name": "Tentative"},
                            {"name": "Confirmed", "color": "green"},
                            {"name": "Seated", "color": "blue"},
                            {"name": "Completed", "color": "gray"},
                            {"name": "No-show", "color": "orange"},
                            {"name": "Cancelled", "color": "red"},
                            {"name": "Waitlist", "color": "yellow"},
                        ]
                    }
                },
                "Guest": {
                    "relation": {
                        "database_id": guests_db,
                        "single_property": {},
                    }
                },
                "Comp?": {"checkbox": {}},
                "Host notes": {"rich_text": {}},
            },
        )
        self.ids["reservations_db"] = reservations_db

        events_db = self.create_database(
            events,
            "Events & Talent",
            {
                "Event": {"title": {}},
                "Date": {"date": {}},
                "Type": {
                    "select": {
                        "options": [
                            {"name": "DJ night"},
                            {"name": "Live"},
                            {"name": "Private buyout"},
                            {"name": "Brand activation"},
                            {"name": "Soft program"},
                        ]
                    }
                },
                "Talent / act": {"rich_text": {}},
                "Status": {
                    "select": {
                        "options": [
                            {"name": "Idea"},
                            {"name": "Hold"},
                            {"name": "Confirmed", "color": "green"},
                            {"name": "Completed", "color": "gray"},
                            {"name": "Cancelled", "color": "red"},
                        ]
                    }
                },
                "Fee / cost": {"number": {}},
                "Notes": {"rich_text": {}},
            },
        )
        self.ids["events_db"] = events_db

        shifts_db = self.create_database(
            team,
            "Shift Schedule",
            {
                "Shift": {"title": {}},
                "Date": {"date": {}},
                "Service night": {
                    "select": {
                        "options": [
                            {"name": "Thu"},
                            {"name": "Fri"},
                            {"name": "Sat"},
                            {"name": "Other"},
                        ]
                    }
                },
                "Role on shift": {
                    "select": {
                        "options": [
                            {"name": "Floor Lead"},
                            {"name": "Host"},
                            {"name": "Door"},
                            {"name": "Bartender"},
                            {"name": "Barback"},
                            {"name": "Server"},
                            {"name": "Security"},
                            {"name": "Manager"},
                        ]
                    }
                },
                "Start": {"rich_text": {}},
                "End": {"rich_text": {}},
                "Status": {
                    "select": {
                        "options": [
                            {"name": "Scheduled"},
                            {"name": "Confirmed", "color": "green"},
                            {"name": "Called out", "color": "red"},
                            {"name": "Replaced", "color": "yellow"},
                            {"name": "Completed", "color": "gray"},
                        ]
                    }
                },
                "Notes": {"rich_text": {}},
            },
        )
        self.ids["shifts_db"] = shifts_db

        closings_db = self.create_database(
            finance,
            "Nightly Closings",
            {
                "Night": {"title": {}},
                "Date": {"date": {}},
                "Status": {
                    "select": {
                        "options": [
                            {"name": "Draft"},
                            {"name": "Submitted"},
                            {"name": "Locked", "color": "green"},
                            {"name": "Revision", "color": "orange"},
                        ]
                    }
                },
                "Covers / headcount": {"number": {}},
                "Gross sales": {"number": {}},
                "Net sales": {"number": {}},
                "Comps total": {"number": {}},
                "Cash": {"number": {}},
                "Card": {"number": {}},
                "Tips pooled": {"number": {}},
                "Variances / notes": {"rich_text": {}},
            },
        )
        self.ids["closings_db"] = closings_db

        incidents_db = self.create_database(
            tonight,
            "Incidents",
            {
                "Incident": {"title": {}},
                "Date": {"date": {}},
                "Severity": {
                    "select": {
                        "options": [
                            {"name": "Low", "color": "gray"},
                            {"name": "Medium", "color": "yellow"},
                            {"name": "High", "color": "orange"},
                            {"name": "Critical", "color": "red"},
                        ]
                    }
                },
                "Type": {
                    "select": {
                        "options": [
                            {"name": "Door refusal"},
                            {"name": "Intoxication"},
                            {"name": "Altercation"},
                            {"name": "Medical"},
                            {"name": "Theft"},
                            {"name": "Property"},
                            {"name": "Discrimination complaint"},
                            {"name": "Staff"},
                            {"name": "Other"},
                        ]
                    }
                },
                "Status": {
                    "select": {
                        "options": [
                            {"name": "Open", "color": "red"},
                            {"name": "Investigating", "color": "yellow"},
                            {"name": "Resolved", "color": "green"},
                            {"name": "Escalated", "color": "orange"},
                        ]
                    }
                },
                "Location": {
                    "select": {
                        "options": [
                            {"name": "Door"},
                            {"name": "Floor"},
                            {"name": "Bar"},
                            {"name": "Restroom"},
                            {"name": "Exterior"},
                            {"name": "Hotel interface"},
                            {"name": "Back of house"},
                        ]
                    }
                },
                "Summary": {"rich_text": {}},
            },
        )
        self.ids["incidents_db"] = incidents_db

        tasks_db = self.create_database(
            admin,
            "Tasks",
            {
                "Task": {"title": {}},
                "Status": {
                    "select": {
                        "options": [
                            {"name": "Todo", "color": "yellow"},
                            {"name": "In progress", "color": "blue"},
                            {"name": "Blocked", "color": "red"},
                            {"name": "Done", "color": "green"},
                            {"name": "Cancelled", "color": "gray"},
                        ]
                    }
                },
                "Priority": {
                    "select": {
                        "options": [
                            {"name": "P0", "color": "red"},
                            {"name": "P1", "color": "orange"},
                            {"name": "P2", "color": "yellow"},
                            {"name": "P3", "color": "gray"},
                        ]
                    }
                },
                "Area": {
                    "select": {
                        "options": [
                            {"name": n}
                            for n in [
                                "Door",
                                "Floor",
                                "Bar",
                                "Back of house",
                                "Hotel liaison",
                                "Finance",
                                "Marketing",
                                "Compliance",
                                "Talent",
                                "Admin",
                            ]
                        ]
                    }
                },
                "Decision?": {"checkbox": {}},
                "Notes": {"rich_text": {}},
            },
        )
        self.ids["tasks_db"] = tasks_db
        for row in self.read_csv("tasks.csv"):
            self.create_row(
                tasks_db,
                {
                    "Task": title_prop(row["Task"]),
                    "Status": select(row["Status"]),
                    "Priority": select(row["Priority"]),
                    "Area": select(row["Area"]),
                    "Decision?": checkbox(row.get("Decision?", "false")),
                    "Notes": text(row.get("Notes", "")),
                },
            )

        compliance_db = self.create_database(
            compliance,
            "Compliance Tracker",
            {
                "Item": {"title": {}},
                "Category": {
                    "select": {
                        "options": [
                            {"name": n}
                            for n in [
                                "Alcohol license",
                                "Business tax",
                                "Insurance",
                                "Fire",
                                "Health",
                                "Music/ASCAP-BMI",
                                "Security",
                                "Employment",
                                "Other",
                            ]
                        ]
                    }
                },
                "Status": {
                    "select": {
                        "options": [
                            {"name": "Active", "color": "green"},
                            {"name": "Pending renewal", "color": "yellow"},
                            {"name": "Expired", "color": "red"},
                            {"name": "N/A", "color": "gray"},
                        ]
                    }
                },
                "Jurisdiction": {
                    "select": {
                        "options": [
                            {"name": "City of Miami Beach"},
                            {"name": "Miami-Dade"},
                            {"name": "State of Florida"},
                            {"name": "Federal"},
                            {"name": "Private/contract"},
                            {"name": "Other"},
                        ]
                    }
                },
                "Notes": {"rich_text": {}},
                "Reminder days": {"number": {}},
            },
        )
        self.ids["compliance_db"] = compliance_db
        for row in self.read_csv("compliance-tracker.csv"):
            self.create_row(
                compliance_db,
                {
                    "Item": title_prop(row["Item"]),
                    "Category": select(row["Category"]),
                    "Status": select(row["Status"]),
                    "Jurisdiction": select(row["Jurisdiction"]),
                    "Notes": text(row.get("Notes", "")),
                    "Reminder days": number(row.get("Reminder days", "")),
                },
            )

        sops_db = self.create_database(
            kb,
            "SOPs",
            {
                "SOP": {"title": {}},
                "Area": {
                    "select": {
                        "options": [
                            {"name": n}
                            for n in [
                                "Door",
                                "Host",
                                "Floor",
                                "Bar",
                                "Cash/close",
                                "Safety",
                                "Talent",
                                "Admin",
                                "Hotel liaison",
                            ]
                        ]
                    }
                },
                "Status": {
                    "select": {
                        "options": [
                            {"name": "Draft"},
                            {"name": "Active", "color": "green"},
                            {"name": "Needs review", "color": "yellow"},
                            {"name": "Archived", "color": "gray"},
                        ]
                    }
                },
                "Audience": {
                    "multi_select": {
                        "options": [
                            {"name": n}
                            for n in [
                                "All staff",
                                "Leads",
                                "Hosts",
                                "Bar",
                                "Security",
                                "Managers",
                            ]
                        ]
                    }
                },
                "Summary": {"rich_text": {}},
            },
        )
        self.ids["sops_db"] = sops_db
        for row in self.read_csv("sops.csv"):
            self.create_row(
                sops_db,
                {
                    "SOP": title_prop(row["SOP"]),
                    "Area": select(row["Area"]),
                    "Status": select(row["Status"]),
                    "Audience": multi_select(row.get("Audience", "")),
                    "Summary": text(row.get("Summary", "")),
                },
            )

        # Agreement + decisions pages
        self.create_page(
            admin,
            "Admin Operating Agreement",
            [
                paragraph("Fill spend tiers with partners, then treat as locked policy."),
                bulleted("Spend ≤ threshold: GM"),
                bulleted("Above threshold: two Owners"),
                bulleted("P1 / private comps: Floor Lead proposes → GM approves"),
                bulleted("Nightly close locked within 24h"),
            ],
        )
        self.create_page(
            admin,
            "Partner Decisions Log",
            [
                paragraph("Log partner decisions with date, amount, outcome, and follow-up task."),
            ],
        )

        print("\nDone. Open Notion — you should see: 🏠 Lounge Admin — Command Center")
        print(f"Parent page id: {self.parent}")
        print(f"Home page id:   {home}")
        return self.ids


def main() -> None:
    token = os.environ.get("NOTION_TOKEN", "").strip()
    parent = os.environ.get("NOTION_PARENT_PAGE_ID", "").strip()
    dry = os.environ.get("NOTION_DRY_RUN", "").strip() in {"1", "true", "yes"}

    if not token:
        die(
            "Set NOTION_TOKEN to your Notion integration secret.\n"
            "Create one at https://www.notion.so/my-integrations"
        )
    if not parent:
        die(
            "Set NOTION_PARENT_PAGE_ID to a Notion page URL or ID that is "
            "shared with the integration (••• → Connections)."
        )

    parent_id = parse_page_id(parent)
    pusher = Pusher(token, parent_id, dry_run=dry)
    ids = pusher.push()

    if not dry:
        import json

        OUT.write_text(json.dumps(ids, indent=2))
        print(f"Wrote {OUT}")


if __name__ == "__main__":
    main()
