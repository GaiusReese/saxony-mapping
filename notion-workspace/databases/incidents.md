# Database: Incidents

**Notion name:** Incidents  
**Location:** Tonight / Admin

## Properties

| Property | Type | Options / notes |
|----------|------|-----------------|
| Incident | Title | Short label |
| ID | Text | `INC-YYYYMMDD-##` |
| Date | Date | include time |
| Severity | Select | Low, Medium, High, Critical |
| Type | Select | Door refusal, Intoxication, Altercation, Medical, Theft, Property, Discrimination complaint, Staff, Other |
| Status | Select | Open, Investigating, Resolved, Escalated |
| Location | Select | Door, Floor, Bar, Restroom, Exterior, Hotel interface, Back of house |
| Reported by | Person | |
| Involved staff | Relation | ↔ People Directory |
| Guest involved | Relation | ↔ Guest Profiles |
| Night | Relation | ↔ Nightly Closings |
| Summary | Text | Facts only |
| Actions taken | Text | |
| Follow-up Task | Relation | ↔ Tasks |
| Notify hotel security? | Checkbox | |
| Owner | Person | |

## Rules

- Facts only; no speculation in Summary
- Critical → notify Owner + GM immediately (phone), then log
- Discrimination / injury → preserve Status = Escalated until Owner reviews
