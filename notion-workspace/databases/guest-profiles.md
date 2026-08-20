# Database: Guest Profiles

**Notion name:** Guest Profiles  
**Location:** Admin Hub / Reservations section

## Properties

| Property | Type | Options / notes |
|----------|------|-----------------|
| Name | Title | Last, First |
| Status | Select | Active, VIP, Watchlist, Banned |
| Phone | Phone | |
| Email | Email | |
| Company / party | Text | |
| Preferences | Multi-select | Champagne, Tequila, Quiet table, Birthday, Anniversary, No photos |
| Allergies / notes | Text | No medical detail beyond guest-stated prefs |
| Visits | Number | Optional rollup later |
| Linked reservations | Relation | ↔ Reservations |
| Host notes | Text | Dress history, tip behavior (professional only) |
| Source | Select | Hotel guest, Local, Influencer, Partner, Walk-in, Private |
| Owner | Person | |

## Rules

- Never store payment card data, passport numbers, or government IDs
- Banned / Watchlist visible only to Floor Lead+ (use locked view or separate restricted DB if needed)
- VIP tag requires GM or Owner

## Views

- VIP — Status = VIP
- Watchlist — Status = Watchlist or Banned (restricted)
- Recently created — last edited
