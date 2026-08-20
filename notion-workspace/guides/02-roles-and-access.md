# Roles and access (joint admin)

Shared ownership without chaos. Notion permissions are page/teamspace based — mirror the matrix below.

## Role definitions

| Role | Who | Primary job |
|------|-----|-------------|
| **Partner / Owner** | Equity or operating partners | Strategy, spend approvals, compliance ownership |
| **GM / Ops Manager** | Day-to-day lead | Schedule, inventory, nightly close integrity |
| **Floor Lead** | Night supervisor | Door/floor, reservations flow, incidents |
| **Host** | Reservations / door | Guest list, dress code, waitlist |
| **Bar Lead** | Senior bartender | Specs, 86s, liquor pars |
| **Finance Partner** | Partner or bookkeeper | Closings, vendors, invoices |
| **Talent Buyer** | Events lead | DJ / entertainment calendar |
| **Staff (read)** | Servers, barbacks, security | SOPs + Tonight read-only |

## Permission matrix

| Area | Owner | GM | Floor Lead | Host | Bar Lead | Finance | Talent | Staff |
|------|:-----:|:--:|:----------:|:----:|:--------:|:-------:|:------:|:-----:|
| Home | Edit | Edit | Edit | View | View | Edit | View | View |
| Tonight | Edit | Edit | Edit | Edit | Edit | View | View | View |
| Reservations DB | Full | Full | Edit | Edit | View | View | View | None |
| Guest Profiles | Full | Full | Edit | Edit | View | View | View | None |
| Shift Schedule | Full | Full | Edit | View | View | View | View | View own |
| Inventory | Full | Full | View | None | Edit | View | None | View |
| Purchase Orders | Full | Edit | None | None | Comment | Full | None | None |
| Events & Talent | Full | Edit | View | View | View | View | Full | View |
| Nightly Closings | Full | Edit | Comment | None | Comment | Full | None | None |
| Incidents | Full | Full | Edit | Edit | Edit | View | View | Comment |
| Compliance | Full | Edit | View | None | None | Edit | None | None |
| Finance folder | Full | View | None | None | None | Full | None | None |
| SOPs / KB | Full | Edit | Edit | View | Edit | View | View | View |
| Admin Hub / Decisions | Full | Edit | Comment | None | None | Edit | Comment | None |
| Archive | Full | Edit | None | None | None | Edit | None | None |

**Full** = create/edit/delete · **Edit** = create/edit · **Comment** = comment only · **View** = read · **None** = no access (hide page)

## Teamspace setup (recommended)

1. Teamspace **Lounge Ops** — everyone above except external bookkeeper
2. Private page group **Finance Vault** — Owners + Finance only
3. Private page group **Partner Room** — Owners only (deal memos, sensitive disputes)
4. Share **Tonight** + **SOPs** with Staff as can view

## Guest access rules

- Hotel liaison / venue partners: Guest Profiles? **No.** Events calendar summary page only.
- Bookkeeper: Finance Vault + Vendors + Nightly Closings (can edit)
- Talent/DJ: single Event page for their night (can comment), never full guest list

## Joint decision rules (put on Admin Operating Agreement page)

1. Spend ≤ threshold (set your $): GM can approve; log in Tasks
2. Spend above threshold: two Owners required; log in Partner Decisions
3. Comps / buyouts above house limit: Floor Lead proposes → GM approves same night → noted on Reservation + Nightly Closing
4. Nightly close locked by GM or Finance within 24h; changes after lock require Owner comment
5. Compliance renewals: Owner is Accountable; GM is Responsible (RACI on Compliance DB)

## Hygiene

- Review access quarterly
- Offboard staff same day in People Directory Status = Inactive + remove Notion seat
- Never paste passwords into Notion — use a password manager; Notion stores “where the vault entry lives” only
