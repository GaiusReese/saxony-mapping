# Database: Inventory Items

**Notion name:** Inventory Items  
**Location:** Inventory

## Properties

| Property | Type | Options / notes |
|----------|------|-----------------|
| Item | Title | Brand + product |
| Category | Select | Spirits, Wine, Champagne, Beer, Mixer, Garnish, Glassware, Disposables, Merch, Other |
| Subcategory | Text | e.g. Tequila |
| Unit | Select | Bottle, Case, Each, Liter |
| On hand | Number | |
| Par | Number | Min on hand before reorder |
| Reorder qty | Number | |
| Preferred vendor | Relation | ↔ Vendors |
| Unit cost | Number | |
| Storage | Select | Main bar, Back bar, Storage cage, Office, Offsite |
| Status | Select | Active, Seasonal, Discontinued, 86 |
| Owner | Person | Usually Bar Lead |
| Notes | Text | |

## Formula (add in Notion)

`Needs reorder` checkbox formula: `prop("On hand") <= prop("Par")`

## Views

- Low stock — Needs reorder = true
- By category — board
- 86 list — Status = 86
- Glassware — Category = Glassware
