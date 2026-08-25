# Database: Shift Schedule

**Notion name:** Shift Schedule  
**Location:** Team

## Properties

| Property | Type | Options / notes |
|----------|------|-----------------|
| Shift | Title | `YYYY-MM-DD · Role · Name` |
| Date | Date | |
| Service night | Select | Thu, Fri, Sat, Other |
| Role on shift | Select | Floor Lead, Host, Door, Bartender, Barback, Server, Security, Manager |
| Person | Relation | ↔ People Directory |
| Start | Text | 21:00 |
| End | Text | 03:30 |
| Status | Select | Scheduled, Confirmed, Called out, Replaced, Completed |
| Notes | Text | |
| Related event | Relation | ↔ Events & Talent |

## Views

- This week — timeline or table sorted by Date
- Tonight — Date is today
- Call-outs — Status = Called out
- By person — filter Person
