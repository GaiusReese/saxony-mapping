# Simple admin mode

For hosts and floor managers who don't need the full back-office kit.

## What admins use (3 things)

| Page / table | Plain name | When |
|--------------|------------|------|
| Tonight | Run the floor | Every service night |
| Guest List | Bookings | When confirming or seating guests |
| Floor Seats | Seat map | When assigning B1–B14, 11–14, 21–24, P1 |

## Simple status words

**Floor Seats**

| Status | Meaning |
|--------|---------|
| Available | Empty |
| Reserved | Booked, not seated yet |
| Occupied | Guest is sitting there |
| Out of order | Broken / don't use |

**Guest List**

| Status | Meaning |
|--------|---------|
| New request | Just inquired |
| Confirmed | Coming tonight |
| Arrived | Seated in the room |
| Done | Left |
| Cancelled | Not coming |
| Waitlist | Maybe, no table yet |

## Nightly flow (5 steps)

1. Open **Tonight**
2. Check **Guest List** for confirmed names
3. Mark seats **Reserved** on **Floor Seats**
4. When guests arrive → **Arrived** on Guest List, **Occupied** on seat
5. Problems → one line in **Issues Log**

## Hide complexity

Owners can keep Finance, Inventory, Compliance, and Tasks under Admin Hub. Don't invite hosts to those pages.

Run `python3 scripts/simplify_notion.py` after any full rebuild to re-apply friendly labels.
