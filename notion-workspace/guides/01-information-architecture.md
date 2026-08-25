# Information architecture

Joint admin workspace for a Miami late-night hospitality lounge. Designed for phone use during service and laptop use for weekly admin.

## Top-level map

```text
Lounge Admin — Joint
├── 🏠 Home / Command Center
├── 📅 Tonight
│   ├── Floor Map (image + Seats board)
│   ├── Pre-Shift Brief
│   ├── Door & Dress Code Card
│   ├── Live Floor Notes
│   └── Linked: Seats · Reservations (Tonight) · Shifts · Incidents
├── 🧾 Admin Hub
│   ├── Partner Decisions Log
│   ├── Weekly Ops Sync
│   ├── Vendor Directory (linked DB)
│   └── Tasks (linked DB)
├── 👥 Team
│   ├── People Directory (DB)
│   ├── Shift Schedule (DB)
│   ├── Training Tracker
│   └── Contacts / Emergency
├── 🍾 Inventory
│   ├── Inventory Items (DB)
│   ├── Purchase Orders (DB)
│   └── Par & 86 List
├── 🎉 Events & Talent
│   ├── Events & Talent (DB)
│   ├── Private Buy Inquiries
│   └── Content / Recap Notes
├── 💵 Finance
│   ├── Nightly Closings (DB)
│   ├── Tips & Payouts
│   ├── Invoices Inbox
│   └── Monthly P&L Notes
├── ⚖️ Compliance (Miami)
│   ├── Compliance Tracker (DB)
│   ├── License Vault (files)
│   └── Inspection Prep
├── 📚 Knowledge Base
│   ├── Floor Map (canonical seat legend)
│   ├── SOPs (DB)
│   ├── Scripts (door, host, VIP)
│   ├── Cocktail Specs (optional)
│   └── Emergency Procedures
└── 🗂 Archive
```

## Homepage layout (Command Center)

Keep the first screen sparse. One purpose: **run the next service night and see admin risk**.

Suggested blocks (top → bottom):

1. Title + one-line status (“Next service: Thu · Doors 10pm”)
2. CTA row: New Reservation · Log Incident · Start Night Close
3. Linked view: **Tonight Reservations**
4. Linked view: **Open Tasks (owners)**
5. Linked view: **Compliance — due ≤ 60 days**
6. Linked view: **Low stock**

Do not put marketing calendars, long brand copy, or full P&L on Home.

## Tonight page

Single job: execute service.

Include:

- Pre-shift checklist (toggle list)
- Entertainment / DJ for the night (linked Event)
- Table map notes (text — Notion isn’t a floor CAD)
- Door policy reminder (synced from SOP)
- Linked DBs filtered to tonight

## Admin Hub

Single job: joint partner coordination outside service hours.

Include:

- Decisions log (who decided what, date, $ impact)
- Standing weekly agenda
- Cross-functional Tasks board (Kanban by Owner)

## Naming conventions

| Object | Pattern | Example |
|--------|---------|---------|
| Nights | `YYYY-MM-DD · Day` | `2026-08-20 · Thu` |
| Events | `YYYY-MM-DD · Talent` | `2026-08-21 · Frank Delour` |
| POs | `PO-YYYYMMDD-##` | `PO-20260818-01` |
| Incidents | `INC-YYYYMMDD-##` | `INC-20260816-02` |
| Guests | `Last, First` | `Reyes, Camila` |
| Seats | Map codes only | `B7`, `I2`, `21`, `P1` |

## Tags to standardize

Use the same select options everywhere:

**Night type:** Regular · Private · Holiday · Soft open · Dark  
**Area:** Door · Floor · Bar · Back of house · Hotel liaison · Finance · Marketing  
**Priority:** P0 · P1 · P2 · P3  
**Service night:** Thu · Fri · Sat (extend if hours expand)

## What stays out of Notion

- Full POS transaction detail (link exports weekly into Nightly Closings)
- Guest payment card data (never)
- Raw security camera footage
- Personal staff HR medical files (use separate HR system; Notion only stores role + emergency contact if consented)
