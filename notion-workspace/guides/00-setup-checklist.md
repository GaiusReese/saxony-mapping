# Setup checklist — stand up the workspace

Estimated build path: create pages → create databases → import CSVs → wire relations → assign people → pin dashboards.

## 0. Notion workspace prep

- [ ] Create or rename a Notion workspace (e.g. **Lounge Admin — Joint**)
- [ ] Invite co-owners as **Workspace Owner** or **Membership Admin**
- [ ] Turn on 2FA for all owners
- [ ] Decide: one shared workspace vs. a Teamspace inside a larger brand workspace
- [ ] Create Teamspace: **Lounge Operations** (recommended)

## 1. Create the page tree

Follow [`01-information-architecture.md`](01-information-architecture.md). Minimum top-level pages:

1. 🏠 Home / Command Center
2. 📅 Tonight
3. 🧾 Admin Hub
4. 👥 Team
5. 🍾 Inventory
6. 🎉 Events & Talent
7. 💵 Finance
8. ⚖️ Compliance (Miami)
9. 📚 Knowledge Base
10. 🗂 Archive

## 2. Create databases (in order)

Create empty databases first, then add relations.

| Order | Database | Spec |
|------:|----------|------|
| 1 | People Directory | `../databases/people-directory.md` |
| 2 | Vendors | `../databases/vendors.md` |
| 3 | Inventory Items | `../databases/inventory-items.md` |
| 4 | Purchase Orders | `../databases/purchase-orders.md` |
| 5 | Guest Profiles | `../databases/guest-profiles.md` |
| 5b | Seats / Tables | `../databases/seats-tables.md` |
| 6 | Reservations | `../databases/reservations.md` |
| 7 | Shift Schedule | `../databases/shift-schedule.md` |
| 8 | Nightly Closings | `../databases/nightly-closings.md` |
| 9 | Incidents | `../databases/incidents.md` |
| 10 | Events & Talent | `../databases/events-talent.md` |
| 11 | Tasks / Action Items | `../databases/tasks.md` |
| 12 | Compliance Tracker | `../databases/compliance-tracker.md` |
| 13 | SOPs | `../databases/sops.md` |

## 3. Import starter data

In each database: `⋯` → **Merge with CSV** (or Import).

| File | Target DB |
|------|-----------|
| `../imports/people-directory.csv` | People Directory |
| `../imports/vendors.csv` | Vendors |
| `../imports/inventory-items.csv` | Inventory Items |
| `../imports/seats-tables.csv` | Seats / Tables |
| `../imports/compliance-tracker.csv` | Compliance Tracker |
| `../imports/sops.csv` | SOPs |
| `../imports/tasks.csv` | Tasks |

Replace placeholder names/emails with your real partners and managers before inviting guests.

## 4. Wire relations

After imports:

- Reservations → Guest Profiles, Seats / Tables, Events, Shift leads
- Nightly Closings → Shift Schedule, Events
- Purchase Orders → Vendors, Inventory Items
- Tasks → People, related Night / Event
- Incidents → People (reported by), Nightly Closing
- Upload floor plan image to Knowledge Base → Floor Map + pin on Tonight

## 5. Access & roles

Apply [`02-roles-and-access.md`](02-roles-and-access.md).

- [ ] Owners: full workspace
- [ ] GM / Ops Manager: edit Ops + Finance views needed
- [ ] Floor leads: Tonight + Reservations + Incidents (can edit)
- [ ] Hosts: Reservations + Guest Profiles (limited)
- [ ] Bartenders / servers: read SOPs + Tonight checklist only
- [ ] Finance partner: Finance + Vendors + POs
- [ ] External bookkeeper: Finance folder only (guest)

## 6. Templates & automations

- [ ] Duplicate page templates from `../templates/` into Notion
- [ ] Add database templates: New Reservation, New Night Close, New Incident
- [ ] Optional Notion Automations: when Reservation Status = Confirmed → notify Floor Lead
- [ ] Optional: recurring Task for Thursday open-prep every Wed 12:00

## 7. Home dashboard widgets

On **Home / Command Center**, embed linked views:

1. Tonight’s Reservations (filter: Date = Today)
2. Open Tasks (Status ≠ Done, Due ≤ 7 days)
3. Low Stock (On Hand ≤ Par)
4. Compliance due in 60 days
5. Unresolved Incidents

## 8. Joint-admin operating agreement (in Notion)

Create a short page **Admin Operating Agreement** covering:

- Who can approve spend over $X
- Who owns guest list / comps
- Who locks nightly close numbers
- How disputes / partner decisions are logged in Tasks
- Weekly sync agenda (use Meeting Notes template)

## Done when

- [ ] Any owner can answer “who’s working Thursday and what’s the guest list?” from Home
- [ ] Night close can be completed on mobile without hunting pages
- [ ] Licenses and insurance renewals are visible 60+ days out
- [ ] SOPs for door, dress code, and cash handling are linked from Tonight
