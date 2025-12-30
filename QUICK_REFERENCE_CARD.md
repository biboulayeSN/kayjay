# 🚀 MAJAY - QUICK REFERENCE CARD

**Print this & pin on your desk!**

---

## 📊 The 3 Plans (Pricing Model)

```
┌──────────────────────────────────────────────────┐
│           PLAN COMPARISON                        │
├──────────────────────────────────────────────────┤
│ Feature          │ FREE      │ PRO       │ ENT    │
│──────────────────────────────────────────────────│
│ Price/Year       │ 0 CFA     │ 25k CFA   │ 250k   │
│ Max Products     │ 7         │ ∞         │ ∞      │
│ Max Stores       │ 1         │ 1         │ 5      │
│ Photos/Product   │ 3         │ 10        │ 20     │
│ WhatsApp         │ ✅        │ ✅        │ ✅     │
│ Telegram         │ ❌        │ ❌        │ ❌     │
│ CRM + Relance    │ ❌        │ ✅        │ ✅     │
│ Trend Radar      │ ❌        │ ❌        │ ✅     │
│ Geo-Analytics    │ ❌        │ ❌        │ ✅     │
│ Team Members     │ 1         │ 1         │ ∞      │
└──────────────────────────────────────────────────┘
```

---

## 🗄️ 28 Tables (Core Database)

### CORE (5)
- `users` - Super Admins & Vendeurs
- `plans` - Plan definitions (free, pro, entreprise)
- `stores` - Boutiques (multi-tenant)
- `products` - Catalogue
- `customers` - CRM

### COMMERCE (2)
- `orders` - Commandes
- `click_events` - Analytics events (temp)

### ANALYTICS (3)
- `trend_data` - Trending products (anonyme)
- `product_analytics` - Metrics per product/day
- `customer_locations` - Where customers live

### GEO (3)
- `regional_stats` - Stats per region/store
- `location_analytics` - Global heatmap
- (customer_locations) ↑

### TEAM (2)
- `team_members` - Agents + habilitations
- (users) ↑

### BILLING (4)
- `subscriptions` - Plan history
- `invoices` - Factures
- `payments` - Transactions
- (plans) ↑

### OTHER (2)
- `audit_logs` - Compliance logging
- 3 materialized views

---

## 🔐 RLS Policies (Multi-Tenancy)

```
✅ Vendeur can see own stores + products
❌ Vendeur CANNOT see other stores
✅ Agent can see assigned store (with habilitations)
❌ Client cannot see admin data
✅ ENTREPRISE can see trend_data (anonyme)
```

---

## ⚙️ 6 Critical Triggers

| Trigger | Purpose | What It Does |
|---------|---------|--------------|
| `check_product_limit()` | Enforce plan limits | Blocks 8th product on FREE |
| `check_photos_limit()` | Photo validation | Blocks 4th photo on FREE |
| `check_multi_store_limit()` | Multi-store limit | Blocks 6th store on ENTREPRISE |
| `update_store_metrics()` | Auto-aggregate | Updates store.total_orders |
| `update_customer_metrics()` | Customer stats | Updates customer.total_spent |
| `aggregate_click_events_to_trend_data()` | Nightly ETL | Creates trend snapshots |

---

## 🎯 Key Queries

### Vendeur Dashboard
```sql
-- Store stats
SELECT total_orders, total_revenue, subscription_plan
FROM stores WHERE owner_id = auth.uid();

-- Recent orders
SELECT * FROM orders WHERE store_id = $1
ORDER BY created_at DESC LIMIT 50;

-- Product performance
SELECT name, views_count, cart_adds_count, orders_count
FROM products WHERE store_id = $1;
```

### Trend Radar (ENTREPRISE)
```sql
-- Top 100 products today
SELECT product_name, click_count, rank_globally
FROM trend_data WHERE snapshot_date = TODAY
ORDER BY rank_globally LIMIT 100;
```

### Geo-Analytics (ENTREPRISE)
```sql
-- Cities heatmap
SELECT city, vendor_count, buyer_count, total_gmv
FROM location_analytics WHERE date = TODAY
ORDER BY total_gmv DESC;
```

---

## 🚀 5-Step Deployment

1. **Create Supabase project** (5 min)
   - https://supabase.com → New Project

2. **Run schema** (5 min)
   - Copy `schema_majay_supabase.sql`
   - SQL Editor → Run

3. **Verify tables** (5 min)
   ```sql
   SELECT COUNT(*) FROM information_schema.tables;
   -- Should be: 28
   ```

4. **Integrate frontend** (10 min)
   - Copy `supabase-integration.ts`
   - npm install @supabase/supabase-js

5. **Test queries** (5 min)
   - useStore(), useProducts(), useOrders()

---

## ⚠️ Critical Points

### Multi-Tenancy
```sql
-- ✅ CORRECT: Filters by store_id
SELECT * FROM products WHERE store_id = $1;

-- ❌ WRONG: No store_id filter
SELECT * FROM products;
```

### Plan Limits
- FREE: 7 products max (enforced by trigger)
- PRO: Unlimited products
- ENTREPRISE: Unlimited products + 5 stores

### Trend Radar
- Snapshot: Daily at 2 AM UTC
- Anonymized: No store_id (cross-tenant)
- Accessible: ENTREPRISE plan only

---

## 📈 Performance Targets

| Query | Expected | Target |
|-------|----------|--------|
| List products | 500k rows | < 200ms |
| Search products | LIKE query | < 300ms |
| Get orders | 50 limit | < 100ms |
| Trend Radar | Top 100 | < 500ms |
| Heatmap | Group by city | < 1000ms |

**Secret**: Use React Query caching + database indexes

---

## 🛠️ Troubleshooting

### "Permission denied"
→ User not owner of store?  
→ Check: WHERE owner_id = auth.uid()

### "Plan free allows maximum 7 products"
→ User hit FREE tier limit  
→ Solution: Upgrade to PRO

### Trend Radar empty tomorrow?
→ Click events not created?  
→ Cron job didn't run?  
→ Debug: `SELECT * FROM trend_data WHERE snapshot_date = TODAY`

### Heatmap not showing my city?
→ Customers missing city field?  
→ Location_analytics not populated?  
→ Check: `SELECT * FROM location_analytics WHERE date = TODAY`

---

## 📚 File Quick Links

| File | Purpose | When to Read |
|------|---------|-------------|
| `schema_majay_supabase.sql` | Main schema | Before deployment |
| `DATABASE_DOCUMENTATION.md` | Detailed docs | For understanding |
| `API_QUERIES.sql` | Query examples | When coding |
| `supabase-integration.ts` | React hooks | For frontend |
| `README_IMPLEMENTATION.md` | Checklist | Before launch |
| `DEPLOYMENT_GUIDE.sql` | Step-by-step | For DevOps |
| `INDEX.md` | File index | For navigation |

---

## 💰 Revenue Model

```
FREE TIER (0 CFA)
├─ 7 products
├─ 3 photos/product
├─ WhatsApp only
└─ NO CRM/Analytics

↓ Upgrade to

PRO TIER (25,000 CFA/year)
├─ Unlimited products
├─ 10 photos/product
├─ CRM + Relance
├─ Product analytics
└─ 1 store only

↓ Upgrade to

ENTREPRISE TIER (250,000 CFA/year)
├─ All PRO features
├─ Trend Radar (see what's selling)
├─ Geo-Analytics (find hot markets)
├─ 5 stores (manage multiple shops)
└─ Team management (agents)
```

---

## 🎬 User Journey

### VENDEUR (Store Owner)
```
1. Sign up (phone)
2. Create store + products (FREE: max 7)
3. Share link to WhatsApp followers
4. Receive orders → Validate → Done!

↓ Upgrade PRO (25k CFA/year) ↓
5. Access CRM (customer history)
6. View product analytics (clicks, conversions)
7. Send relance to inactive customers

↓ Upgrade ENTREPRISE (250k CFA/year) ↓
8. Create 5 stores (manage multiple shops)
9. See Trend Radar (best-selling products globally)
10. See Geo-Analytics (where to target customers)
11. Hire agents (restricted access)
```

### CLIENT (Buyer)
```
1. Click link from vendor's Instagram bio
2. Browse products (fast loading)
3. Add to cart (haptic feedback)
4. Checkout → "Order on WhatsApp"
5. Vendor gets structured message
6. Vendor validates → Order delivered!
```

---

## 🔑 ENV Variables

```bash
# .env.local (Never commit!)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

---

## 📞 API Endpoints (if REST)

```
POST /auth/signup
POST /auth/login
GET  /stores/:slug (public)
GET  /products/:store_id
POST /orders
GET  /trend/products (ENTREPRISE)
GET  /geo/heatmap (ENTREPRISE)
```

---

## ✅ Pre-Launch Checklist

- [ ] Schema deployed (28 tables)
- [ ] Triggers tested (product limit, etc.)
- [ ] RLS policies verified
- [ ] Frontend integrated
- [ ] Queries tested
- [ ] Backups configured
- [ ] Monitoring setup
- [ ] Team trained
- [ ] Security reviewed
- [ ] Performance OK

---

## 🎓 Learning Order

1. **Understand PRD** (5 min) - What are we building?
2. **Read SCHEMA_VISUAL_MAP** (15 min) - How are tables related?
3. **Read DATABASE_DOCUMENTATION** (30 min) - What does each table do?
4. **Run schema** (5 min) - Deploy to Supabase
5. **Copy integration.ts** (5 min) - Setup frontend
6. **Follow DEPLOYMENT_GUIDE** (30 min) - Test everything
7. **Launch!** 🚀

---

## 🚨 Golden Rules

1. **ALWAYS** filter by store_id
2. **NEVER** bypass RLS with service_role
3. **Test** in staging before production
4. **Backup** daily
5. **Monitor** performance
6. **Document** changes
7. **Train** your team
8. **Celebrate** success! 🎉

---

**Version**: 1.0  
**Date**: 2025-12-30  
**Status**: ✅ Ready to Go!  

**Print & Share!** 📌
