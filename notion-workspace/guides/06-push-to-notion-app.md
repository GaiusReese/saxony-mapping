# Put this workspace into the Notion app (2 minutes of setup)

This repo cannot open your Notion account by itself. One internal integration unlocks a script that **creates the pages + databases inside your Notion app**.

## Do this once

### 1. Create an integration
1. Open https://www.notion.so/my-integrations  
2. **New integration** → name it `Lounge Admin Push`  
3. Associate it with your workspace  
4. Copy the **Internal Integration Secret** (starts with `ntn_` or `secret_`)

### 2. Create a parent page in Notion
1. In the Notion app: **New page** → title it `Lounge Admin`  
2. Open that page → top-right **•••** → **Connections** → **Connect to** → select `Lounge Admin Push`  
3. Copy the page URL from the browser/app share link

### 3. Send me these two values (paste in chat)
```text
NOTION_TOKEN=ntn_...your_secret...
NOTION_PARENT_PAGE_ID=https://www.notion.so/Your-Page-................
```

I will run:
```bash
export NOTION_TOKEN='...'
export NOTION_PARENT_PAGE_ID='...'
python3 scripts/push_to_notion.py
```

That creates in your Notion app:
- Command Center + Tonight / Team / Inventory / Events / Finance / Compliance / Knowledge Base
- **Seats / Tables** with all **23** map seats (B1–B14, I1–I4, 21–24, P1)
- Reservations (linked to seats), Guests, People, Vendors, Inventory, Tasks, SOPs, Compliance, etc.

### 4. After it runs
1. Open **Lounge Admin — Command Center** in the Notion app  
2. Upload your floor plan image on **📚 Knowledge Base → 🗺 Floor Map**  
3. Replace placeholder people/vendor emails  
4. Invite co-admins to the page/teamspace

## Security
- Treat the integration secret like a password  
- You can revoke it anytime at https://www.notion.so/my-integrations  
- Do not commit the secret into git
