# Saxony Mapping — Joint Admin Notion Workspace

Blueprint and import kits for a **joint administrative Notion workspace** for a Miami hospitality lounge.

Use this repo to stand up Notion in a weekend: information architecture, role permissions, database schemas, CSV starters, and page templates.

## Quick start — get it into the Notion app

1. Follow [`notion-workspace/guides/06-push-to-notion-app.md`](notion-workspace/guides/06-push-to-notion-app.md)
2. Paste your `NOTION_TOKEN` + parent page URL in chat (or export them) and run:

```bash
export NOTION_TOKEN='ntn_...'
export NOTION_PARENT_PAGE_ID='https://www.notion.so/...'
python3 scripts/push_to_notion.py
python3 scripts/simplify_notion.py   # friendly labels for hosts
```

That creates the live Command Center, seat map database, and admin databases **inside Notion**, then switches to **simple admin mode** (see [`guides/07-simple-admin-mode.md`](notion-workspace/guides/07-simple-admin-mode.md)).

## Manual / kit start (no API)

1. Read [`notion-workspace/guides/00-setup-checklist.md`](notion-workspace/guides/00-setup-checklist.md)
2. Build the page tree from [`notion-workspace/guides/01-information-architecture.md`](notion-workspace/guides/01-information-architecture.md)
3. Create databases using [`notion-workspace/databases/`](notion-workspace/databases/)
4. Import starter rows from [`notion-workspace/imports/`](notion-workspace/imports/)
5. Apply roles from [`notion-workspace/guides/02-roles-and-access.md`](notion-workspace/guides/02-roles-and-access.md)
6. Duplicate templates from [`notion-workspace/templates/`](notion-workspace/templates/) into Notion

## What’s included

| Area | Purpose |
|------|---------|
| Ops Command Center | Nightly open/close, floor notes, incidents |
| Floor Map / Seats | B1–B14, I1–I4, 21–24, P1 — tied to reservations |
| Guest & Reservations | Tables, VIPs, walk-ins, hotel comps |
| Team & Scheduling | Roster, shifts, training |
| Inventory & Vendors | Liquor, mixers, glassware, POs |
| Events & Talent | DJs, private buys, special nights |
| Finance Admin | Nightly close, tips, invoices |
| Compliance Miami | Licenses, insurance, inspections |
| Knowledge Base | SOPs, scripts, dress code, emergency |

## Design principles

- **One source of truth** for joint owners/managers — no parallel spreadsheets
- **Night-of workflow first** — dashboards usable at 9:30pm on a phone
- **Clear ownership** — every database has an Owner role property
- **Miami Beach realities** — late-night lounge ops, valet/hotel adjacency, dress code, entertainment calendar
