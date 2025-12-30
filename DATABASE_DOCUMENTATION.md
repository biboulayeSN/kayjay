# 📊 Documentation - Schéma SQL Majay Supabase

## 📋 Vue d'ensemble

Voici le schéma SQL **complet et prêt pour production** de Majay - une plateforme SaaS de social commerce avec support pour :

✅ **Multi-tenancy** strict via RLS  
✅ **3 plans tarifaires** (Free, Pro, Entreprise) avec limites SQL  
✅ **Trend Radar** - Produits tendance globaux (anonymisé)  
✅ **Geo-Analytics** - Heatmap des villes actives  
✅ **CRM & Segmentation** - RFM scoring automatique  
✅ **Team Management** - Agents avec habilitations granulaires  
✅ **Billing & Invoicing** - Gestion des souscriptions et paiements  

---

## 🗂️ Structure des Tables

### **1. Core Tables**

#### `plans` - Définition des abonnements
Contient les 3 plans tarifaires avec limites:

| Plan | Prix | Max Produits | Max Stores | Max Photos |
|------|------|------------|-----------|----------|
| **free** | 0 CFA | 7 | 1 | 3 |
| **pro** | 25 000 CFA/an | ∞ | 1 | 10 |
| **entreprise** | 250 000 CFA/an | ∞ | 5 | 20 |

Features activées per plan: `{"whatsapp": true, "crm": false, ...}`

#### `users` - Super Admins & Vendeurs
- `phone` (unique) - Identifiant principal
- `is_super_admin` - Pour accès admin global
- `role_type` - owner, manager, agent, accountant

#### `stores` - Boutiques (multi-tenant)
- `owner_id` → users
- `slug` - URL publique unique
- `subscription_plan` → plans
- `subscription_expires_at` - Auto-renouvellement
- `latitude, longitude` - Pour géolocalisation
- Metrics: `total_orders`, `total_revenue`

#### `products` - Catalogue
- `store_id` → stores (isolé par tenant)
- `images[]` - Array d'URLs
- `views_count`, `cart_adds_count`, `orders_count` - Engagement
- Trigger: **Limite automatique par plan** (FREE=7, PRO=∞)

#### `customers` - Clients CRM
- `store_id` → stores
- `city, region, latitude, longitude` - Pour Geo-Analytics
- `customer_segment` - ENUM: champion, loyal, potential, at_risk, lost, new
- `favorite_category`, `private_notes`, `tags`

#### `orders` - Commandes
- `store_id` → stores
- `customer_id` → customers (FK nullable)
- `items[]` - Array JSONB: `[{product_id, quantity, unit_price, ...}]`
- `status` - ENUM: pending, confirmed, preparing, ready, delivered, cancelled
- `source` - ENUM: whatsapp, telegram, direct
- Trigger: **Mise à jour automatique des metrics** (store + customer)

---

### **2. Analytics Tables**

#### `click_events` - Événements non-persistants
Table temporaire pour tracker les interactions:
- `event_type` - view, cart_add, purchase
- `session_id` - Pour identifier une session unique
- `ip_hash` - Anonymisation
- ⚠️ **À nettoyer périodiquement** après agrégation dans `trend_data`

#### `trend_data` - Trend Radar (anonymisé)
Snapshot **quotidien** des produits tendance (libre d'accès globalement):
- `product_id` - Lien au produit
- `click_count, cart_add_count, order_count` - Métriques agrégées
- `rank_globally, rank_in_category` - Classement
- `trend_direction` - up, down, stable
- `snapshot_date` - DATE du snapshot
- **Accessible uniquement via PLAN ENTREPRISE**

Population: Via fonction `aggregate_click_events_to_trend_data()` (nightly cron)

#### `product_analytics` - Analytics par produit/jour
Table pour dashboards détaillés:
- `store_id, product_id, date` - Clé composite unique
- `views, cart_adds, purchases` - Métriques quotidiennes
- `conversion_rate` - Calculé
- Utilisable pour graphes temporels

---

### **3. Geo-Analytics Tables**

#### `customer_locations` - Tracking des emplacements
- `customer_id` → customers
- `city, region, latitude, longitude`
- `visit_count` - Nombre de visites depuis cette localisation
- Pour tracer où vivent/achètent les clients

#### `regional_stats` - Statistiques par région/store
Agrégation quotidienne:
- `store_id, city, region, date` - Clé composite
- `active_customers` - Nombre de clients actifs
- `total_orders, total_revenue` - Métriques agrégées
- `avg_order_value` - Calculé
- Pour **dashboards régionaux par vendeur**

#### `location_analytics` - Heatmap globale (cross-tenant)
Agrégation **anonyme et globale**:
- `city, region, date` - Clé composite
- `vendor_count` - Nombre de vendeurs actifs dans la ville
- `buyer_count` - Nombre d'acheteurs actifs
- `total_gmv` - GMV global (Gross Merchandise Value)
- Pour **visualiser les zones chaudes** (Heatmap Majay)
- **Accessible uniquement aux plans ENTREPRISE**

---

### **4. Team & Permissions**

#### `team_members` - Agents/Collaborateurs
- `store_id, user_id` - Relation unique par agent
- `role` - owner, manager, agent, accountant
- `habilitations` - JSONB avec permissions granulaires:
  ```json
  {"orders": true, "products": false, "customers": true, "analytics": false}
  ```
- `is_active, joined_at, last_activity`

---

### **5. Billing & Subscriptions**

#### `subscriptions` - Historique des abonnements
- `store_id, plan_name, annual_price`
- `starts_at, expires_at`
- `auto_renew` - Renouvellement automatique
- Track l'historique des changements de plan

#### `invoices` - Factures
- `store_id, subscription_id`
- `invoice_number` (unique)
- `amount, currency`
- `payment_status` - unpaid, partial, paid, overdue, refunded
- `line_items[]` - Array JSONB détaillant les charges
- `issued_at, due_at, paid_at`

#### `payments` - Paiements
- `invoice_id, store_id`
- `amount, payment_method`
- `reference` - ID de la transaction externe (Wave, Orange Money, etc.)
- `status` - Track les paiements partiels

---

### **6. Audit & Logs**

#### `audit_logs` - Journal des actions
- `user_id, store_id` - Qui a fait quoi
- `action` - create_product, update_order, etc.
- `entity_type, entity_id` - Quelle table/enregistrement
- `old_values, new_values` - JSONB des changements
- `ip_address, user_agent` - Context technique
- Pour compliance et debugging

---

## 🔐 Row Level Security (RLS)

Toutes les tables multi-tenant activent RLS automatiquement:

### Politique: `stores_select_own`
```sql
owner_id = auth.uid() 
OR EXISTS (SELECT 1 FROM team_members WHERE store_id = stores.id AND user_id = auth.uid())
```
✅ Un user ne voit que ses propres stores  
✅ Les agents d'une équipe voient le store  

### Politique: `products_select_own`
```sql
EXISTS (SELECT 1 FROM stores WHERE id = store_id 
  AND (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM team_members...)))
```
✅ Isolation stricte par store_id  
✅ Pas d'accès cross-store  

**Idem pour**: `customers`, `orders`, `product_analytics`, `regional_stats`, `invoices`, `payments`

---

## ⚙️ Triggers & Functions

### 1. `check_product_limit()` 
**Enforces**: FREE=7, PRO=∞, ENTREPRISE=∞

```
BEFORE INSERT ON products
→ Compte produits du store
→ Récupère max_products du plan
→ RAISE EXCEPTION si dépassement
```

### 2. `check_photos_limit()`
**Enforces**: FREE=3, PRO=10, ENTREPRISE=20 photos/produit

```
BEFORE INSERT/UPDATE ON products
→ Compte images dans array
→ Valide vs plan
```

### 3. `check_multi_store_limit()`
**Enforces**: FREE/PRO=1 store, ENTREPRISE=5 stores

```
BEFORE INSERT ON stores
→ Compte stores actifs du propriétaire
→ Bloque si dépassement
```

### 4. `update_store_metrics()`
```
AFTER UPDATE orders
→ Si status = 'delivered':
  - store.total_orders += 1
  - store.total_revenue += order.total
```

### 5. `update_customer_metrics()`
```
AFTER INSERT orders
→ Si status = 'delivered':
  - customer.total_orders += 1
  - customer.total_spent += order.total
  - customer.last_order_date = NOW()
```

### 6. `aggregate_click_events_to_trend_data()`
```
Nightly (cron):
→ Agrège click_events du jour
→ Crée snapshots dans trend_data
→ Calcule rank_globally, rank_in_category
→ Détermine trend_direction (up/down/stable)
```

---

## 📊 Materialized Views

### `v_active_stores_with_plans`
```sql
Stores actifs + infos plan
- Utile pour SuperAdmin dashboard
```

### `v_trending_products`
```sql
Top 100 produits du jour (trending)
- Pour Trend Radar dashboard
- Visible uniquement PLAN ENTREPRISE
```

### `v_city_heatmap`
```sql
Heatmap des villes actives
- lat/long pour visualisation carte
- vendor_count, buyer_count, gmv
```

---

## 📈 Indexes (Performance)

### Recherche
- `products_search` - Full-text search FR sur nom/description
- `customers_search` - Full-text search FR sur nom

### Filtrage multi-colonnes
- `orders_store_status` - Filtrer par store + status
- `products_store_active` - Filtrer par store + is_active
- `customers_store_segment` - Filtrer par store + segment

### Temps
- `orders_created_brin` - BRIN index économe pour created_at
- `click_events_created_brin` - BRIN index pour click_events
- `invoices_issued_at` - Pour requêtes par date de facture

---

## 🚀 Déploiement

### Étapes

1. **Créer projet Supabase**
   ```
   https://supabase.com → New Project
   ```

2. **Exécuter le schema**
   ```
   SQL Editor → New Query
   Copier schema_majay_supabase.sql
   Run
   ```

3. **Activer Extensions**
   ```
   Database → Extensions
   ✓ pgcrypto
   ✓ uuid-ossp
   ✓ pgtrgm
   ✓ unaccent
   ```

4. **Vérifier RLS**
   ```
   Database → RLS
   Tous les tables doivent avoir policies créées
   ```

5. **Scheduler Jobs** (Nightly Cron)
   ```
   aggregate_click_events_to_trend_data() → Quotidien 02:00 UTC
   update_customer_segments() → Quotidien 03:00 UTC
   regional_stats aggregation → Quotidien 04:00 UTC
   location_analytics aggregation → Quotidien 05:00 UTC
   ```

---

## 🔗 Intégration Frontend (Next.js)

```typescript
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)

// Query: Produits du store
const { data: products } = await supabase
  .from('products')
  .select('*')
  .eq('store_id', storeId)

// Mutation: Créer un produit
const { data: newProduct } = await supabase
  .from('products')
  .insert({ store_id: storeId, name: 'Test', price: 5000 })
  .select()

// RPC: Statistiques du store
const { data: stats } = await supabase
  .rpc('get_store_stats', { p_store_id: storeId })
```

---

## 📖 Fichiers Inclus

| Fichier | Description |
|---------|-------------|
| `schema_majay_supabase.sql` | **Schéma SQL complet** - À exécuter en premier |
| `DEPLOYMENT_GUIDE.sql` | **Guide étape-par-étape** de déploiement |
| `API_QUERIES.sql` | **Queries réutilisables** pour frontend |
| `DATABASE_DOCUMENTATION.md` | **Ce fichier** - Vue d'ensemble |

---

## ⚠️ Points Critiques

### Multi-Tenancy
- **TOUJOURS** filtrer par `store_id` côté database
- **JAMAIS** bypasser les RLS policies avec `service_role`
- Tester les queries en tant que user standard

### Plan Limits
- Les **triggers SQL** font respecter les limites
- Ne pas permettre au frontend de créer 8 produits en FREE
- Vérifier les exceptions au moment de l'INSERT

### Trend Radar
- Données **anonymisées** (produit_id seulement)
- Snapshot **quotidien** via cron job
- Accessible **uniquement PLAN ENTREPRISE**
- Cross-tenant (combine tous les stores)

### Geo-Analytics
- Granularité: **Ville** (pas de full address pour anonymité)
- Location_analytics est **cross-tenant anonyme**
- Regional_stats est **tenant-specific** (par store)

### Performance
- Utiliser `LIMIT/OFFSET` pour pagination
- Cacher côté frontend (React Query)
- Indexes composites pour filtres multi-colonnes
- Materialized views pour dashboards lourds

---

## 🆘 Troubleshooting

### "Permission denied" sur INSERT
→ Vérifier les RLS policies  
→ S'assurer que l'user a `owner_id` ou est dans `team_members`

### "Plan % allows maximum X products"
→ User a atteint la limite de son plan  
→ Upgrade de plan requis

### Trend Radar vide
→ Vérifier que `aggregate_click_events_to_trend_data()` s'exécute chaque nuit  
→ S'assurer que des `click_events` sont créés (INSERT depuis client)

### Heatmap ne s'affiche pas
→ Vérifier que `location_analytics` est peuplé  
→ S'assurer que les `customers` ont `city` et `latitude/longitude`  
→ Vérifier que le plan est ENTREPRISE (geo_analytics feature)

---

## 📞 Support

Pour questions spécifiques:
1. Consulter `API_QUERIES.sql` pour samples
2. Vérifier les triggers dans `schema_majay_supabase.sql` section 8
3. Lire les RLS policies (section 9)

---

**Schéma créé**: 2025-12-30  
**Version**: 1.0 (Production-Ready)  
**Stack**: Next.js 15 + Supabase (PostgreSQL) + Capacitor + Cloudflare
