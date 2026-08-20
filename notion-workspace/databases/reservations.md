# Database: Reservations

**Notion name:** Reservations  
**Location:** Tonight + Admin

## Properties

| Property | Type | Options / notes |
|----------|------|-----------------|
| Reservation | Title | `Last · party of N · time` |
| Date | Date | Service date |
| Arrival time | Text | e.g. 10:30pm |
| Party size | Number | |
| Table / area | Select | Bar, High-top, Booth, Lounge, Standing, TBD |
| Status | Select | Inquiry, Tentative, Confirmed, Seated, Completed, No-show, Cancelled, Waitlist |
| Guest | Relation | ↔ Guest Profiles |
| Occasion | Select | None, Birthday, Anniversary, Private, Corporate, Hotel |
| Min spend / notes | Text | |
| Comp? | Checkbox | |
| Comp approver | Person | |
| Source | Select | Email, Phone, Hotel concierge, Instagram, Partner, Walk-in |
| Floor lead | Person | |
| Host notes | Text | |
| Event night | Relation | ↔ Events & Talent |
| Tags | Multi-select | VIP, Press, Sensitive, Late arrival |

## Views

- **Tonight** — Date is today, Status not in Cancelled
- **This week** — calendar by Date
- **Waitlist** — Status = Waitlist
- **No-shows (30d)** — for pattern review
- **Comps** — Comp checked

## Template: New Reservation

Auto body:

```
## Guest ask
-

## House notes
-

## Arrival plan
- [ ] Confirm dress code sent
- [ ] Confirm party size / arrival window
- [ ] Flag Floor Lead if VIP
```
