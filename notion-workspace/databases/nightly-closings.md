# Database: Nightly Closings

**Notion name:** Nightly Closings  
**Location:** Finance

## Properties

| Property | Type | Options / notes |
|----------|------|-----------------|
| Night | Title | `YYYY-MM-DD · Day` |
| Date | Date | |
| Status | Select | Draft, Submitted, Locked, Revision |
| Floor lead | Person | |
| Covers / headcount | Number | Est. or POS |
| Gross sales | Number | |
| Net sales | Number | |
| Comps total | Number | |
| Cash | Number | |
| Card | Number | |
| Tips pooled | Number | |
| Variances / notes | Text | |
| Incidents linked | Relation | ↔ Incidents |
| Event | Relation | ↔ Events & Talent |
| Locked by | Person | |
| Locked at | Date | include time |

## Body template sections

```
## POS export
- [ ] Upload Z-report / nightly export

## Variance explanation
-

## Follow-ups
- Tasks created: 
```

## Views

- Last 14 nights
- Unlocked — Status ≠ Locked
- By month
