# Database: Seats / Tables

**Notion name:** Seats / Tables  
**Location:** Tonight + Knowledge Base (Floor Map page)  
**Source map:** `../guides/05-floor-map.md`

## Properties

| Property | Type | Options / notes |
|----------|------|-----------------|
| Seat | Title | Code exactly as on map: `B1` … `B14`, `I1` … `I4`, `21`–`24`, `P1` |
| Zone | Select | Bar, Island, Lounge, Private |
| Sort order | Number | For stable Tonight sorting (see CSV) |
| Capacity | Number | Default covers for that position |
| Min spend | Number | Optional; especially P1 |
| Status | Select | Open, Hold, Seated, Closed, OOS |
| Tonight reservation | Relation | ↔ Reservations (optional reverse) |
| Notes | Text | Sightline, high-traffic, wheelchair, etc. |
| VIP default | Checkbox | True for P1 (and any future premium) |
| Owner | Person | Usually Floor Lead / Host lead |

## Views

- **Floor board** — Board grouped by Zone, cards sorted by Sort order  
- **Open now** — Status = Open or Hold  
- **Private / VIP** — Zone = Private OR VIP default  
- **Bar rail** — Zone = Bar  
- **OOS** — Status = OOS (broken stool, spill, etc.)

## Service-night workflow

1. Pre-shift: set all active seats to **Open**; set known OOS  
2. On reservation confirm: set seat(s) → **Hold** + link Reservation  
3. On arrival: **Seated**  
4. On turn / leave: back to **Open** (or Hold if next booking)  
5. End of night: reset to Open; leave OOS if still broken → create Task

## Relation to Reservations

Add on Reservations: **Seat(s)** = Relation → Seats / Tables (allow multiple).
