# 📊 MAJAY - Schéma Visuel Complet

## 🗺️ Relationships Map

```
┌──────────────────────────────────────────────────────────────────┐
│                      CORE DOMAIN MODEL                           │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│   PLANS (3 tiers: Free, Pro, Entreprise)                        │
│     │                                                             │
│     └──► STORES (Multi-tenant, isolated)                         │
│          ├──► PRODUCTS (Catalog, 7-∞ per plan)                  │
│          │    ├── images[] (3-20 per product)                   │
│          │    ├── views_count                                    │
│          │    └── tags[]                                         │
│          │                                                        │
│          ├──► CUSTOMERS (CRM, RFM segmentation)                 │
│          │    ├── total_orders, total_spent                     │
│          │    ├── customer_segment (champion, loyal, ...)       │
│          │    └── favorite_category                              │
│          │                                                        │
│          └──► ORDERS (Commandes)                                │
│               ├── items[] (JSONB array)                         │
│               │   ├── product_id                                │
│               │   ├── quantity                                  │
│               │   └── unit_price                                │
│               ├── status (pending → delivered)                  │
│               ├── source (whatsapp, telegram, direct)           │
│               └── delivered_at (timestamp)                      │
│                                                                  │
│   USERS                                                          │
│     ├── owner_id (FK to STORES)                                 │
│     └── is_super_admin (boolean)                                │
│                                                                  │
│   TEAM_MEMBERS (ENTREPRISE only)                               │
│     ├── user_id (FK to USERS)                                   │
│     ├── store_id (FK to STORES)                                │
│     ├── role (owner, manager, agent, accountant)               │
│     └── habilitations (JSONB) {orders, products, customers...}  │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                    ANALYTICS DOMAIN MODEL                        │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│   CLICK_EVENTS (Temp table, nightly aggregation)               │
│     ├── product_id                                              │
│     ├── event_type (view, cart_add, purchase)                  │
│     ├── session_id                                              │
│     ├── customer_city                                           │
│     └── created_at (TIMESTAMP)                                  │
│          │ (aggregated nightly)                                 │
│          ▼                                                       │
│   TREND_DATA (Snapshot quotidien, cross-tenant anonyme)        │
│     ├── product_id (NO store_id = anonyme)                     │
│     ├── click_count, cart_add_count, order_count              │
│     ├── rank_globally, rank_in_category                        │
│     ├── trend_direction (up, down, stable)                     │
│     └── snapshot_date = TODAY (accessible ENTREPRISE only)     │
│                                                                  │
│   PRODUCT_ANALYTICS (Metrics per store/product/day)            │
│     ├── store_id, product_id, date (unique composite)          │
│     ├── views, cart_adds, purchases                            │
│     ├── revenue, conversion_rate                               │
│     └── For detailed dashboards (store owner visible)          │
│                                                                  │
│   CUSTOMER_LOCATIONS (Track where customers live)              │
│     ├── customer_id                                             │
│     ├── city, region, latitude, longitude                      │
│     └── visit_count                                             │
│                                                                  │
│   REGIONAL_STATS (Aggregated per store/city/day)              │
│     ├── store_id, city, date (unique composite)                │
│     ├── active_customers, total_orders, total_revenue          │
│     └── Per-vendor visibility (private)                        │
│          │ (Merge all stores anonymously)                      │
│          ▼                                                       │
│   LOCATION_ANALYTICS (Global heatmap, cross-tenant)            │
│     ├── city, date (unique composite)                          │
│     ├── vendor_count (N stores active in city)                │
│     ├── buyer_count (N customers active in city)              │
│     ├── total_gmv (GMV cross-tenant)                          │
│     └── Visible ENTREPRISE (see where market is hot)          │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────┐
│                    BILLING & COMPLIANCE                          │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│   SUBSCRIPTIONS (History of plan changes)                      │
│     ├── store_id                                                │
│     ├── plan_name (free, pro, entreprise)                      │
│     ├── annual_price (0, 25000, 250000 CFA)                    │
│     ├── starts_at, expires_at                                  │
│     └── auto_renew (boolean)                                    │
│                                                                  │
│   INVOICES (Factures)                                          │
│     ├── subscription_id (FK)                                    │
│     ├── invoice_number (unique)                                │
│     ├── amount, currency                                        │
│     ├── payment_status (unpaid, partial, paid, overdue)        │
│     ├── issued_at, due_at, paid_at                             │
│     └── line_items (JSONB)                                      │
│          │                                                       │
│          ▼                                                       │
│   PAYMENTS (Transaction records)                               │
│     ├── invoice_id                                              │
│     ├── amount, payment_method (wave, orange_money, ...)       │
│     ├── reference (external transaction ID)                    │
│     └── status (unpaid, partial, paid, ...)                    │
│                                                                  │
│   AUDIT_LOGS (Compliance & debugging)                         │
│     ├── user_id, store_id                                      │
│     ├── action (create_product, update_order, ...)            │
│     ├── entity_type, entity_id                                │
│     ├── old_values, new_values (JSONB)                         │
│     ├── ip_address, user_agent                                │
│     └── created_at                                              │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

---

## 📋 Table Statistics

| Table | Rows/Store | Retention | RLS Policy | Usage |
|-------|-----------|-----------|-----------|-------|
| **stores** | 1-5 | Forever | owner_id \| team_member | Core |
| **products** | 7-∞ | Forever | store_id | Core |
| **customers** | ↑ | Forever | store_id | Core |
| **orders** | ↑ | Forever | store_id | Core |
| **click_events** | 100k+/day | 7-14 days | store_id | Analytics (cleanup) |
| **trend_data** | ∞ | Snapshots daily | N/A | Analytics (cross-tenant) |
| **product_analytics** | ↑ | Forever | store_id | Analytics (detailed) |
| **team_members** | 1-10 | Forever | store_id | Enterprise |
| **invoices** | ↑ | Forever | store_id | Billing |
| **audit_logs** | ↑ | 90 days (archive) | user_id \| super_admin | Compliance |

---

## 🔐 RLS Policy Matrix

| Table | Owner Access | Agent Access | Public | Notes |
|-------|-------------|-------------|--------|-------|
| **stores** | ✅ Full | ❌ (None) | ❌ | Only owner OR team_member can view |
| **products** | ✅ Full | ⚠️ Partial (habilitations) | ❌ | Filtered by store_id |
| **customers** | ✅ Full | ⚠️ Partial | ❌ | Cannot see other stores' customers |
| **orders** | ✅ Full | ⚠️ Partial | ❌ | Filtered by store_id |
| **trend_data** | ❌ | ❌ | ✅ (ENTREPRISE) | Cross-tenant, anonymized |
| **location_analytics** | ❌ | ❌ | ✅ (ENTREPRISE) | Global heatmap, anonymized |
| **audit_logs** | ⚠️ Own | ❌ | ❌ | Super admin sees all |

---

## ⚙️ Triggers Chain

```
INSERT PRODUCT
    ↓
check_product_limit()
├─ SELECT max_products FROM plans WHERE name = store.subscription_plan
├─ Count existing products
└─ RAISE EXCEPTION if limit exceeded (FREE=7)
    ├─ FREE: ❌ 8th product
    ├─ PRO: ✅ All
    └─ ENTREPRISE: ✅ All

INSERT/UPDATE PRODUCT (images)
    ↓
check_photos_limit()
├─ SELECT max_photos_per_product FROM plans
├─ Count ARRAY_LENGTH(new.images)
└─ RAISE EXCEPTION if exceeded (FREE=3, PRO=10, ENT=20)

INSERT STORE
    ↓
check_multi_store_limit()
├─ SELECT max_stores FROM plans
├─ Count stores per owner_id
└─ RAISE EXCEPTION if exceeded (FREE=1, ENT=5)

UPDATE ORDER (status = 'delivered')
    ↓
update_store_metrics()
├─ UPDATE stores SET total_orders += 1, total_revenue += order.total
└─ UPDATE customers SET total_orders += 1, total_spent += order.total

NIGHTLY CRON @ 2 AM UTC
    ↓
aggregate_click_events_to_trend_data()
├─ GROUP BY product_id
├─ SUM(event_type = 'view') → click_count
├─ INSERT INTO trend_data
└─ DELETE old click_events
```

---

## 📊 Data Size Estimation

Assuming **10,000 stores** on Majay:

| Table | Rows/Store | Total Rows | Size |
|-------|-----------|-----------|------|
| stores | 1 | 10k | 5 MB |
| products | 50 avg | 500k | 250 MB |
| customers | 200 avg | 2M | 500 MB |
| orders | 300 avg | 3M | 1.5 GB |
| click_events (7 days) | 1000/day | 70M | 7 GB (cleanup) |
| trend_data | 500k unique | 500k | 100 MB |
| product_analytics (90 days) | 50 * 90 | 450k | 50 MB |
| **Total (prod ready)** | - | **~6M** | **~2.5 GB** |

---

## 🚀 Performance Targets

| Query | Data | Expected | Target | Index |
|-------|------|----------|--------|-------|
| List products | 500k rows | Full scan | < 200ms | store_id + is_active |
| Search products | 500k rows | LIKE %term% | < 300ms | GIN (full-text) |
| Get orders | 3M rows | 50 limit | < 100ms | store_id, created_at |
| Trend Radar | 500k snapshot | Top 100 | < 500ms | rank_globally |
| Heatmap | 5k cities | City group | < 1000ms | date, city |

---

## 💾 Storage Optimization

### Images
- Stored as URLs array in `products.images`
- Actual files on Cloudflare R2
- Cleanup strategy: Mark deleted products, remove R2 files after 30 days

### Click Events
- Created daily: ~1000 clicks/store/day
- 10k stores = 10M clicks/day
- Cleanup: Delete after 7 days (after trend_data aggregation)
- Keeps database size manageable

### Audit Logs
- Every INSERT/UPDATE/DELETE logged
- ~100 actions/store/day
- Cleanup: Archive after 90 days to cold storage

---

## 🔄 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER INTERACTIONS                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  VENDEUR (Store Owner)                                         │
│    ├─ Create/Update/Delete PRODUCTS                            │
│    │  └─ Triggers: check_product_limit(), check_photos_limit() │
│    ├─ View CUSTOMERS (CRM)                                    │
│    ├─ View ORDERS (Commandes)                                 │
│    │  └─ Update status: pending → delivered                    │
│    │      └─ Triggers: update_store_metrics()                 │
│    ├─ View PRODUCT_ANALYTICS (if PRO+)                        │
│    │  └─ Stored via middleware (not real-time)                │
│    └─ (if ENTREPRISE) View TREND_RADAR + GEO_ANALYTICS        │
│                                                                 │
│  CLIENT (Buyer)                                               │
│    ├─ Browse PRODUCTS via public slug                         │
│    │  └─ Triggers: INSERT click_events (event_type='view')   │
│    ├─ Add to cart                                             │
│    │  └─ Triggers: INSERT click_events (event_type='cart_add')│
│    └─ Checkout (WhatsApp/Telegram)                            │
│       ├─ Triggers: INSERT Orders                              │
│       ├─ Triggers: INSERT/UPDATE Customers                    │
│       └─ Triggers: INSERT click_events (event_type='purchase')│
│                                                                 │
│  NIGHTLY JOB (2-5 AM UTC)                                     │
│    ├─ Aggregate click_events → trend_data (anonymized)        │
│    ├─ Update customer_segments (RFM scoring)                  │
│    ├─ Build regional_stats (per store/city)                  │
│    ├─ Build location_analytics (global heatmap)              │
│    └─ Cleanup old click_events (7 days old)                  │
│                                                                 │
│  SUPER_ADMIN                                                   │
│    ├─ View v_active_stores_with_plans                        │
│    ├─ Monitor audit_logs                                      │
│    ├─ Manage subscriptions (manual override)                  │
│    └─ View platform-wide analytics                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📈 Growth Projections (Year 1)

| Month | Stores | Products | Customers | Orders | GMV (CFA) |
|-------|--------|----------|-----------|--------|-----------|
| M1 | 100 | 5k | 20k | 1k | 50M |
| M3 | 500 | 25k | 100k | 10k | 500M |
| M6 | 2k | 100k | 500k | 100k | 5B |
| M12 | 10k | 500k | 2M | 3M | 150B |

---

## ✅ Deployment Checklist

- [ ] All tables created (11 core + 6 analytics)
- [ ] All indexes created (20+ indexes)
- [ ] All triggers deployed (6 triggers)
- [ ] RLS policies active (10 policies)
- [ ] Plans seeded (Free, Pro, Entreprise)
- [ ] Extensions enabled (pgcrypto, uuid-ossp, pgtrgm)
- [ ] Nightly cron jobs configured (4 jobs)
- [ ] Backups configured (daily)
- [ ] Monitoring setup (Sentry, Datadog, etc.)
- [ ] Documentation reviewed
- [ ] Team trained on RLS + multi-tenancy

---

**Créé**: 2025-12-30  
**Version**: 1.0  
**Prêt pour Production** ✅
