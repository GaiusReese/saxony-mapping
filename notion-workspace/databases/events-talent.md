# Database: Events & Talent

**Notion name:** Events & Talent  
**Location:** Events

## Properties

| Property | Type | Options / notes |
|----------|------|-----------------|
| Event | Title | `YYYY-MM-DD · Talent or Private` |
| Date | Date | |
| Type | Select | DJ night, Live, Private buyout, Brand activation, Soft program |
| Talent / act | Text | |
| Status | Select | Idea, Hold, Confirmed, Completed, Cancelled |
| Fee / cost | Number | |
| Deposit paid | Checkbox | |
| Contact | Text | Agent / email / phone |
| Genre / vibe | Multi-select | House, Afro house, Open format, Hip hop, Jazz, Latin, Other |
| Expected energy | Select | Soft lounge, Peak late, High intensity |
| Tech needs | Text | |
| Marketing notes | Text | |
| Linked reservations | Relation | ↔ Reservations |
| Owner | Person | Talent Buyer / GM |

## Views

- Upcoming — Date ≥ today, Status ≠ Cancelled
- Calendar
- Settlements due — Completed + Fee not empty + follow-up
