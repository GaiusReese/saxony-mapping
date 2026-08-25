# Database: Purchase Orders

**Notion name:** Purchase Orders  
**Location:** Inventory / Finance

## Properties

| Property | Type | Options / notes |
|----------|------|-----------------|
| PO # | Title | `PO-YYYYMMDD-##` |
| Vendor | Relation | ↔ Vendors |
| Status | Select | Draft, Submitted, Confirmed, Delivered, Partial, Cancelled, Paid |
| Requested by | Person | |
| Approver | Person | |
| Order date | Date | |
| Needed by | Date | |
| Items summary | Text | Or relation to Inventory if you prefer multi-item child DB later |
| Est. total | Number | USD |
| Actual total | Number | |
| Delivery notes | Text | |
| Invoice file | Files | |
| Linked night | Date | Optional service date impact |

## Approval rule

Mirror Admin Operating Agreement spend threshold on the Approver field.
