# Nightly workflow

Use **Bookings** as the floor. Do not create ad-hoc tables with new seat names — pick an existing Location.

## Before doors

1. Confirm a Night exists for the service date.
2. Confirm Bookings has 23 rows for that date (`11–14`, `B1–B14`, `21–24`, `P1`). If any are missing, run `npm run open-night -- --date YYYY-MM-DD`.
3. Filter Bookings to that date. Sort by `Sort` so the sheet follows the room.
4. Enter Holds and Confirmed names from the book.

## During service

| Action | What to edit |
| --- | --- |
| Guest is named on a seat | Status → Confirmed, link Client, link Promoter if there is one |
| Guest arrives | Status → Arrived, fill Arrival time |
| Guest sits | Status → Seated, set Party size |
| Walk-in | Check Walk-in, create or link Client |
| Guest moves | Clear or Close the old seat; fill the new seat row |
| Comp / notes | Notes. Do not overwrite Client history |

Anyone with **Can edit** on Bookings can change these fields live. Notion records **Last edited by**.

## After close

1. Seated tables → Closed. Expected guests who never came → No-show. Dead holds → Cancelled.
2. Enter Spend if you track minimums.
3. Set the Night status to Closed.
4. Leave every row in place. Tomorrow is a new date, not a wiped sheet.

## Adding a new guest or promoter

From the Client or Promoter cell, choose **+ New**. Fill name and phone at minimum. That profile is then available every later night.

## Do not

- Delete Locations.
- Reuse yesterday’s booking rows by changing the date (that destroys history).
- Give door staff Full access on the parent page (they can delete databases).
