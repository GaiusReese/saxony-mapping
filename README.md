# Saxony Lounge Ops

Nightly seating, guest, and promoter workspace for the Saxony floor.

The room has **23 seats** from the lounge map. Those IDs are the keys everything else hangs off:

| Zone | Seats |
| --- | --- |
| Left Lounge | 11, 12, 13, 14 |
| Bar | B1–B14 |
| Right Lounge | 21, 22, 23, 24 |
| Private | P1 |

This repo builds that room in **Notion**, with a live floor sheet staff can edit each night, and client/promoter records that carry over.

## What you get in Notion

| Database | What it is |
| --- | --- |
| **Locations** | The 23 seats. Do not add random rows here unless the room changes. |
| **Clients** | Guest book: name, phone, Instagram, VIP level, preferences, visit count, last visit, spend. |
| **Promoters** | Who booked the table, with booking history. |
| **Nights** | One row per service date. |
| **Bookings** | The floor. One row per seat per night. This is what hosts edit during service. |

A booking row links a **date + seat** to an optional **client** and **promoter**. Status moves `Open → Held → Confirmed → Arrived → Seated → Closed` (or `No-show` / `Cancelled`). Notion’s last-edited fields show who changed the row.

```text
Nights ─── 1 night, 23 bookings ─── Locations (B1, 11, P1, …)
                │
                ├── Clients (guest profile)
                └── Promoters (who filled the table)
```

## Nightly workflow

1. Before doors, open that service date so all 23 seats exist (`npm run open-night`, or duplicate yesterday’s filtered view after the first night is created).
2. Share **Saxony Lounge Ops** with the people working that night (**Can edit**, not Full access).
3. Hosts fill Client, Promoter, Party size, Status, and Notes on the Bookings sheet.
4. After close, mark no-shows, capture spend if you track it, set the Night to **Closed**. Leave the rows — that is your history.

Service date follows the door, not the clock: before 6:00 a.m. still counts as the previous night. Pass `--date 2026-08-20` when you want a specific date.

Staff how-to: [docs/NIGHTLY_WORKFLOW.md](docs/NIGHTLY_WORKFLOW.md)  
Who should be able to edit: [docs/PERMISSIONS.md](docs/PERMISSIONS.md)

## Build it in your Notion workspace

You need a Notion workspace you own (or admin access) and a page the integration can write into.

1. Create an internal connection: [Notion developer connections](https://www.notion.so/profile/integrations) → Internal → New connection. Copy the token.
2. Create an empty page, e.g. **Hospitality**. On that page: **••• → Connections → add the connection**.
3. Copy the page ID from the URL (the 32-character hex at the end).
4. Put both values in `.env`:

```bash
cp .env.example .env
```

```env
NOTION_TOKEN=ntn_...
NOTION_PARENT_PAGE_ID=32characterid
```

5. Install and create the workspace:

```bash
npm install
npm test
npm run provision
```

That creates **Saxony Lounge Ops**, seeds the 23 locations, and opens tonight’s floor. IDs are saved to `workspace-ids.json` (gitignored).

Open another night later:

```bash
npm run open-night
npm run open-night -- --date 2026-08-22
```

### CSV fallback

If you would rather import by hand:

```bash
npm run export-csv
```

Then in Notion, create databases and **Merge with CSV** from the `csv/` folder. You will still need to turn Client / Promoter / Location into relations in the Notion UI. The provision script does that for you.

## Views to add once (2 minutes in Notion)

The API creates the tables. These views are easier in the Notion UI and make the sheet usable on a phone at the host stand:

**Bookings**
- Table: filter `Date is today` (or this week), sort by `Sort`.
- Board: group by `Status`.
- Table grouped by `Zone` for a floor walk (Bar / Left / Right / Private).

**Clients / Promoters**
- Gallery or table sorted by last visit.
- Filter VIP is VVIP for the door list.

**Nights**
- Calendar on `Date`.

## Floor map

A labeled SVG of the room lives at [assets/saxony-floorplan.svg](assets/saxony-floorplan.svg). Drag it onto the Saxony Lounge Ops page in Notion if you want the map next to the sheet.
