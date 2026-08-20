# Floor map — seat inventory

Source: lounge floor plan provided by ops (navy/gold schematic). Use this as the canonical seat list for Notion **Seats / Tables**.

## Zones

```text
                    [ LEFT / I ]          [ CENTER BAR ]              [ RIGHT LOUNGE ]
                                              BAR
                         I1                    |                         23 · 24
                         I2              B1..B5 | B10..B14                  ·
                         I3                    |                      21 · 22
                         I4              B6 B7 B8 B9                         P1 (alcove)
```

| Zone | Codes | Count | Typical use |
|------|-------|------:|-------------|
| **Bar** | B1–B14 | 14 | Bar stools around U-shaped bar |
| **Island / Interior** | I1–I4 | 4 | Left elongated seating (island / secondary bar side) |
| **Lounge** | 21, 22, 23, 24 | 4 | Right lounge tables/clusters |
| **Private / Premium** | P1 | 1 | Far-right alcove / premium table |
| **Total** | | **23** | |

## Bar stool map (U-bar)

| Side | Seats | Notes |
|------|-------|-------|
| Left vertical | B1, B2, B3, B4, B5 | Top → bottom along left outer edge |
| Bottom horizontal | B6, B7, B8, B9 | Left → right along bottom of U |
| Right vertical | B10, B11, B12, B13, B14 | Top → bottom along right outer edge |

## Lounge / private

| Seat | Zone | Notes |
|------|------|-------|
| 23, 24 | Lounge — central cluster | Pair / two-top cluster mid-right |
| 21, 22 | Lounge — bottom-right perimeter | Along diagonal wall |
| P1 | Private alcove | Semi-enclosed far right — VIP / min-spend default |

## Notion usage

1. Import `../imports/seats-tables.csv` into **Seats / Tables** DB  
2. On **Reservations**, relate `Seat(s)` → one or more seats  
3. On **Tonight**, linked view: Seats filtered Status ≠ Closed, or a board by Zone  
4. Keep a static copy of the floor plan image on the **Tonight** page and on **Knowledge Base → Floor Map** (upload the PNG/JPG you shared)

## Host conventions (recommended)

- Assign **P1** only with Floor Lead+ approval  
- Bar walk-ins: prefer open B seats before breaking lounge tables  
- Party of 3–4 lounge: prefer 21–22 or 23–24 as a pair; do not split across Bar + Lounge without noting in Reservation  
- Mark seat **Status = Hold** when a confirmed reservation is within arrival window
