# 🚀 MAJAY - IMPLEMENTATION READY

## 📦 Fichiers Créés

Vous disposez maintenant de **4 fichiers clés** pour déployer Majay en production :

### 1. **schema_majay_supabase.sql** (3500+ lignes)
- ✅ Schéma SQL complet (11 tables core + 6 analytics)
- ✅ ENUM types pour plans, statuts, segments
- ✅ RLS policies pour multi-tenancy strict
- ✅ 6 triggers pour validation automatique (plan limits, metrics)
- ✅ 20+ indexes pour performance
- ✅ 3 materialized views (trending, heatmap, stats)

**À faire**: Copier-coller ce fichier dans Supabase Studio → SQL Editor → Run

---

### 2. **DEPLOYMENT_GUIDE.sql** (400+ lignes)
- ✅ Instructions étape-par-étape
- ✅ Tests pour chaque trigger
- ✅ Configuration des jobs nightly (Trend Radar, Geo-Analytics)
- ✅ Vérification des RLS policies
- ✅ Seed data pour tests

**À faire**: Suivre les 9 étapes pour déployer en staging d'abord

---

### 3. **DATABASE_DOCUMENTATION.md** (600+ lignes)
- ✅ Vue d'ensemble complète du schéma
- ✅ Descriptions de chaque table
- ✅ Explications des triggers & functions
- ✅ Guide troubleshooting
- ✅ Indexes pour performance

**À faire**: Lire pour comprendre l'architecture

---

### 4. **supabase-integration.ts** (700+ lignes)
- ✅ TypeScript types pour toutes les tables
- ✅ 15+ React Query hooks prêts à l'emploi
- ✅ Mutations pour CRUD (Create, Read, Update, Delete)
- ✅ Realtime subscriptions
- ✅ Exemple d'usage component

**À faire**: Importer dans votre projet Next.js et utiliser directement

---

### 5. **API_QUERIES.sql** (450+ lignes)
- ✅ 30+ requêtes SQL réutilisables
- ✅ Queries par persona (Vendeur, Client, Admin, Entreprise)
- ✅ Queries par feature (CRM, Trend Radar, Geo-Analytics)
- ✅ Procedures et functions utilities
- ✅ Exemples d'intégration Supabase JS Client

**À faire**: Utiliser comme référence pour écrire des queries custom

---

## 🎯 Architecture (Vue d'ensemble)

```
┌─────────────────────────────────────────────────────────────┐
│                     MAJAY ARCHITECTURE                      │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Frontend (Next.js 15 + React Query)                        │
│  ├─ Stores Dashboard (Vendeurs)                             │
│  ├─ Customer Storefront (Public)                            │
│  ├─ CRM & Analytics (Pro+)                                  │
│  └─ Trend Radar + Geo-Heatmap (Entreprise)                 │
│                 │                                            │
│                 ▼ (Supabase JS Client)                      │
│  ┌────────────────────────────────────────────────┐         │
│  │   SUPABASE (PostgreSQL + Auth + Realtime)      │         │
│  ├────────────────────────────────────────────────┤         │
│  │ Core Tables                                     │         │
│  │ ├─ users (Super Admin, Vendeurs)               │         │
│  │ ├─ stores (Boutiques multi-tenant)             │         │
│  │ ├─ products (Catalogue par store)              │         │
│  │ ├─ customers (CRM avec RFM segmentation)       │         │
│  │ ├─ orders (Commandes)                          │         │
│  │ └─ plans (3 tiers: Free, Pro, Entreprise)      │         │
│  │                                                 │         │
│  │ Analytics Tables                                │         │
│  │ ├─ click_events (Events temps-réel)            │         │
│  │ ├─ trend_data (Snapshot quotidien)             │         │
│  │ ├─ product_analytics (Metrics par jour)        │         │
│  │ ├─ regional_stats (Stats par région/store)     │         │
│  │ └─ location_analytics (Heatmap globale)        │         │
│  │                                                 │         │
│  │ Business Tables                                 │         │
│  │ ├─ team_members (Agents + habilitations)       │         │
│  │ ├─ subscriptions (Historique abonnements)       │         │
│  │ ├─ invoices (Factures)                         │         │
│  │ ├─ payments (Transactions)                      │         │
│  │ └─ audit_logs (Compliance)                      │         │
│  │                                                 │         │
│  │ Security                                        │         │
│  │ ├─ RLS Policies (Isolation stricte par store)   │         │
│  │ ├─ Triggers (Validation limites plans)          │         │
│  │ ├─ Functions (Agrégation analytics)             │         │
│  │ └─ Indexes (Performance optimisée)              │         │
│  └────────────────────────────────────────────────┘         │
│                 │                                            │
│                 ├─ Realtime (Orders, Analytics)             │
│                 ├─ Auth (Phone-based)                       │
│                 └─ Storage (Images via Cloudflare R2)       │
│                                                              │
│  Scheduled Jobs (Nightly @ 2-5 AM UTC)                     │
│  ├─ Aggregate clicks → Trend Radar                          │
│  ├─ Update customer segments (RFM)                          │
│  ├─ Calculate regional stats                                │
│  └─ Build location heatmap (cross-tenant)                   │
│                                                              │
│  Edge (Cloudflare Workers)                                  │
│  ├─ PDF Invoice generation                                  │
│  └─ Webhooks (Payment callbacks)                            │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## ✅ Checklist de Déploiement

### Phase 1: Setup Supabase (30 min)
- [ ] Créer compte Supabase (https://supabase.com)
- [ ] Créer nouveau projet "majay-prod"
- [ ] Copier DATABASE_URL et ANON_KEY
- [ ] Exécuter `schema_majay_supabase.sql` en full
- [ ] Vérifier toutes les tables créées: `SELECT * FROM information_schema.tables WHERE table_schema = 'public'`
- [ ] Activer extensions: pgcrypto, uuid-ossp, pgtrgm
- [ ] Vérifier RLS: Database → RLS (toutes les tables doivent avoir policies)

### Phase 2: Configure Features (45 min)
- [ ] Seed 3 plans (FREE, PRO, ENTREPRISE) - Fait automatiquement par schema
- [ ] Tester trigger product_limit: Créer store FREE + 8 produits (doit échouer au 8ème)
- [ ] Tester trigger multi_store_limit: Créer 6 stores sur FREE (doit échouer au 6ème)
- [ ] Tester trigger photo_limit: Créer produit FREE avec 4 photos (doit échouer)
- [ ] Setup scheduled jobs pour Trend Radar (nightly @ 2 AM UTC)
- [ ] Setup scheduled jobs pour Geo-Analytics (nightly @ 4 AM UTC)

### Phase 3: Frontend Integration (1-2 hours)
- [ ] Installer `@supabase/supabase-js` et `@tanstack/react-query`
- [ ] Copier `supabase-integration.ts` dans `lib/`
- [ ] Configurer env vars: `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [ ] Importer hooks dans vos components
- [ ] Tester query: `useStore()`, `useProducts()`, `useOrders()`
- [ ] Tester mutation: `useCreateProduct()`, `useUpdateOrderStatus()`

### Phase 4: Testing (1 hour)
- [ ] Test multi-tenancy: Login comme vendeur1, ne pas voir les données de vendeur2
- [ ] Test plan limits: FREE can't add 8th product
- [ ] Test Trend Radar: Click on 100 products → tomorrow check trend_data
- [ ] Test Geo-Analytics: Customers from 5 cities → check location_analytics heatmap
- [ ] Test RFM segmentation: Orders automated update customer_segment
- [ ] Test team members: Invite agent with restricted habilitations

### Phase 5: Launch Production
- [ ] Setup auth (Phone-based via Supabase Auth)
- [ ] Configure Cloudflare Workers for PDF generation
- [ ] Setup payment processor webhooks
- [ ] Enable monitoring: Supabase Dashboard → Database → Logs
- [ ] Setup backups: Automatic daily backups (Supabase Pro)
- [ ] Create runbooks for incidents (RLS down, Trend Radar stale, etc.)

---

## 🔑 Points Critiques

### 1. **Multi-Tenancy (CRITICAL)**
```sql
-- TOUJOURS filtrer par auth.uid() ou store_id
-- ✅ Correct:
SELECT * FROM products WHERE store_id = $1 AND owner_id = auth.uid()

-- ❌ JAMAIS:
SELECT * FROM products -- Sans WHERE!
```

### 2. **Plan Limits (Validation à plusieurs niveaux)**
```
Database Level (Triggers): FREE=7 produits, bloque INSERT du 8ème
   ↓
Application Level: Check store.subscription_plan avant afficher "Ajouter produit"
   ↓
UI Level: Disabled button si limite atteinte
```

### 3. **Trend Radar (Anonymisation)**
- Store les clics **sans store_id** dans trend_data
- Snapshot quotidien seulement
- Accessible **uniquement PLAN ENTREPRISE**
- Combine tous les stores librement (anonyme)

### 4. **Geo-Analytics (Cross-tenant)**
- `location_analytics` est **global et anonyme**
- Accessible **uniquement PLAN ENTREPRISE**
- `regional_stats` est **par store** (privé)

### 5. **Performance**
- Query principale: `SELECT * FROM products WHERE store_id = ? ORDER BY created_at LIMIT 50`
- Index utilisé: `idx_products_store_id` + `idx_products_created_at`
- Cache côté frontend: React Query (5 min default)

---

## 🛠️ Troubleshooting Rapide

### "Permission denied" sur INSERT product
```
→ Vérifier: owner_id = auth.uid() dans stores
→ Vérifier: User est owner du store, pas agent
→ Vérifier: RLS policy products_insert_own est active
```

### "Plan free allows maximum 7 products"
```
→ User a atteint limite FREE
→ Solution: Upgrade à PRO (25 000 CFA/an)
→ Ou: Désactiver un produit ancien
```

### Trend Radar vide demain matin
```
→ Vérifier: Click events existent dans click_events table
→ Vérifier: Cron job aggregate_click_events_to_trend_data() s'est exécuté
→ Vérifier: Date du snapshot = aujourd'hui
→ Debug: SELECT COUNT(*) FROM trend_data WHERE snapshot_date = CURRENT_DATE
```

### Heatmap ne montre pas sa ville
```
→ Vérifier: Customers ont city rempli
→ Vérifier: Orders existent et status = 'delivered'
→ Vérifier: location_analytics a été peuplé (cron job)
→ Debug: SELECT * FROM location_analytics WHERE date = CURRENT_DATE
```

---

## 📊 KPIs à Monitorer

| KPI | Target | Query |
|-----|--------|-------|
| LCP | < 1.2s | Lighthouse (Frontend) |
| Orders/Day | ↑ 10%/mois | SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURRENT_DATE |
| Conversion | > 2% | SELECT SUM(purchases) / SUM(views) FROM product_analytics |
| Retention (Pro) | > 60% | SELECT COUNT(*) FROM subscriptions WHERE auto_renew = true |
| Trend Radar Usage | > 50% ENTREPRISE | SELECT COUNT(DISTINCT store_id) FROM click_events |
| Geo Diversity | > 50 cities | SELECT COUNT(DISTINCT city) FROM location_analytics |

---

## 🎓 Next Steps for Your Team

### Pour l'équipe Engineering
1. Importer `schema_majay_supabase.sql` en staging
2. Tester tous les triggers & RLS policies
3. Intégrer `supabase-integration.ts` dans le frontend
4. Faire code review sur les RLS policies (sécurité critique)

### Pour l'équipe Product
1. Lire `DATABASE_DOCUMENTATION.md` pour comprendre limites par plan
2. Valider que les features par plan matchent le PRD:
   - FREE: WhatsApp seulement, 7 produits, 3 photos
   - PRO: CRM + Relance, photos 10, illimité produits
   - ENTREPRISE: Multi-store (5), Trend Radar, Geo-Analytics

### Pour l'équipe Sales
1. Comprendre le pricing par tier (voir `schema_majay_supabase.sql` section plans)
2. Savoir expliquer limitations par plan (trigger SQL enforcent)
3. Pitch différenciateur: Trend Radar (voyez quoi vendre) + Geo-Analytics (explorez où)

### Pour l'équipe Support
1. Mémoriser les erreurs courantes (voir Troubleshooting)
2. Savoir comment vérifier limites de plans (COUNT products)
3. Savoir escalate RLS policy issues au team engineering

---

## 📞 Contacts & Resources

- **Supabase Docs**: https://supabase.com/docs
- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **React Query Docs**: https://tanstack.com/query/latest
- **Cloudflare Workers**: https://developers.cloudflare.com/workers/

---

## 📝 Historique Versions

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-12-30 | Schema + RLS + Triggers + Analytics complet |

---

## ✨ Summary

**Vous avez maintenant**:
- ✅ Schéma SQL production-ready
- ✅ Multi-tenancy isolé par RLS
- ✅ Validation plan-limits via triggers
- ✅ Trend Radar (anonyme, cross-tenant)
- ✅ Geo-Analytics avec heatmap
- ✅ TypeScript types + React hooks
- ✅ 30+ requêtes SQL prêtes à l'emploi
- ✅ Guide déploiement complet

**Prochaine étape**: Exécuter le schema en **staging** et faire un test complet avant production.

Bon coding! 🚀

---

*Créé par Cursor avec le PRD Majay v1.0*
*Next.js 15 + Supabase (PostgreSQL) + React Query + Capacitor + Cloudflare*
