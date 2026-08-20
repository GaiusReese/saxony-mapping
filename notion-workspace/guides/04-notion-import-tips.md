# Notion import tips

## CSV → database

1. Create the database with properties from the matching `databases/*.md` spec first  
2. Open DB → `⋯` → **Merge with CSV** (preferred) or import CSV as new DB then move  
3. Map columns carefully (Select options must match spelling)  
4. Relations and People cannot import from these CSVs — set those manually after  
5. Delete example rows once real data is in

## Property gotchas

- **Select / Multi-select:** create options before merge when possible  
- **Phone / Email:** use Notion’s property types after import if CSV brought them in as Text  
- **Formulas:** add `Needs reorder` on Inventory after numbers are real  
- **Files:** Compliance PDFs upload manually into Document property

## Suggested build order for relations

People → Vendors → Inventory → Guests → Seats / Tables → Events → Shifts → Reservations → Closings → Incidents → Tasks → Compliance → SOPs
