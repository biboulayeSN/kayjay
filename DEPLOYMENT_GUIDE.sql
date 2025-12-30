-- ============================================================================
-- GUIDE DE DEPLOIEMENT - Majay Supabase
-- ============================================================================

-- ÉTAPE 1: CRÉER UN NOUVEAU PROJET SUPABASE
-- 1. Aller sur https://supabase.com
-- 2. Créer un nouveau projet: "majay-prod" (ou "majay-staging")
-- 3. Copier la DATABASE URL et l'API KEY

-- ÉTAPE 2: EXÉCUTER CE SCHEMA
-- Option A: Via Supabase Studio (Web)
--   1. Aller à https://app.supabase.com
--   2. Ouvrir le projet
--   3. SQL Editor → New Query
--   4. Copier-coller le contenu du fichier schema_majay_supabase.sql
--   5. Cliquer "Run"

-- Option B: Via psql (CLI)
--   psql "postgresql://[user]:[password]@[host]:5432/postgres" < schema_majay_supabase.sql

-- ÉTAPE 3: VÉRIFIER LE SCHEMA
SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';

-- Devrait afficher:
-- ✓ plans
-- ✓ users
-- ✓ stores
-- ✓ products
-- ✓ customers
-- ✓ orders
-- ✓ click_events
-- ✓ trend_data
-- ✓ product_analytics
-- ✓ customer_locations
-- ✓ regional_stats
-- ✓ location_analytics
-- ✓ team_members
-- ✓ subscriptions
-- ✓ invoices
-- ✓ payments
-- ✓ audit_logs

-- ============================================================================
-- ÉTAPE 4: CONFIGURER L'AUTHENTIFICATION SUPABASE
-- ============================================================================

-- Supabase utilise son propre schéma "auth" pour les users
-- Nos users et stores sont connectés via auth.uid()

-- Pour tester localement avec docker:
-- docker run -d --name supabase -p 5432:5432 \
--   -e POSTGRES_PASSWORD=your_password \
--   postgres:latest

-- ============================================================================
-- ÉTAPE 5: ACTIVER LES EXTENSIONS
-- ============================================================================

-- Vérifier que ces extensions sont activées dans Supabase Studio:
-- 1. Database → Extensions
-- 2. Rechercher et ENABLE:
--    ✓ pgcrypto (pour gen_random_uuid())
--    ✓ uuid-ossp (pour uuid generation)
--    ✓ pgtrgm (pour full-text search en français)

-- Ou executer:
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgtrgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- ============================================================================
-- ÉTAPE 6: TESTER LES TRIGGERS
-- ============================================================================

-- Test 1: Vérifier qu'un store FREE ne peut pas dépasser 7 produits
-- 
-- DO $$
-- DECLARE
--   v_store_id UUID;
--   v_i INT;
-- BEGIN
--   -- Créer un store test en FREE
--   INSERT INTO stores (owner_id, name, slug, subscription_plan)
--   SELECT users.id, 'Test Store', 'test-store-' || NOW()::text, 'free'
--   FROM users LIMIT 1
--   RETURNING id INTO v_store_id;
--   
--   -- Insérer 7 produits (devrait fonctionner)
--   FOR v_i IN 1..7 LOOP
--     INSERT INTO products (store_id, name, price) 
--     VALUES (v_store_id, 'Produit ' || v_i, 5000);
--   END LOOP;
--   
--   -- Insérer le 8ème produit (devrait échouer)
--   INSERT INTO products (store_id, name, price) 
--   VALUES (v_store_id, 'Produit 8', 5000);
--   
--   RAISE NOTICE 'Test réussi!';
-- END $$;

-- Test 2: Vérifier qu'un store ENTREPRISE peut avoir 5 stores
-- 
-- INSERT INTO stores (owner_id, name, slug, subscription_plan)
-- VALUES
--   (select id from users limit 1, 'Store 1', 'store-1', 'entreprise'),
--   (select id from users limit 1, 'Store 2', 'store-2', 'entreprise'),
--   (select id from users limit 1, 'Store 3', 'store-3', 'entreprise'),
--   (select id from users limit 1, 'Store 4', 'store-4', 'entreprise'),
--   (select id from users limit 1, 'Store 5', 'store-5', 'entreprise');
-- -- Le 6ème devrait échouer

-- ============================================================================
-- ÉTAPE 7: SCHEDULED JOBS POUR AGRÉGATION
-- ============================================================================

-- Pour Trend Radar: Agrégation quotidienne des clics
-- 
-- Dans Supabase, créer une "Function" avec:
-- - Nom: aggregate_trends_daily
-- - HTTP method: POST
-- - Exécution: via Vercel Cron (ou similar)
-- 
-- Contenu:
-- SELECT aggregate_click_events_to_trend_data();
--
-- Fréquence: Quotidienne à 2h du matin (UTC)
--
-- Exemple CRON: 0 2 * * * (tous les jours à 2h)

-- Pour Regional Stats: Agrégation quotidienne des stats géographiques
-- 
-- INSERT INTO regional_stats (store_id, city, region, active_customers, total_orders, total_revenue, date)
-- SELECT
--   o.store_id,
--   c.city,
--   c.region,
--   COUNT(DISTINCT c.id),
--   COUNT(DISTINCT o.id),
--   COALESCE(SUM(o.total), 0),
--   CURRENT_DATE
-- FROM orders o
-- JOIN customers c ON o.customer_id = c.id
-- WHERE DATE(o.created_at) = CURRENT_DATE
-- GROUP BY o.store_id, c.city, c.region
-- ON CONFLICT (store_id, city, date) DO UPDATE SET
--   active_customers = EXCLUDED.active_customers,
--   total_orders = EXCLUDED.total_orders,
--   total_revenue = EXCLUDED.total_revenue;

-- Pour Location Analytics: Agrégation globale (cross-tenant anonyme)
-- 
-- INSERT INTO location_analytics (city, region, vendor_count, buyer_count, total_transactions, total_gmv, date)
-- SELECT
--   c.city,
--   c.region,
--   COUNT(DISTINCT s.id),
--   COUNT(DISTINCT c.id),
--   COUNT(DISTINCT o.id),
--   COALESCE(SUM(o.total), 0),
--   CURRENT_DATE
-- FROM orders o
-- JOIN customers c ON o.customer_id = c.id
-- JOIN stores s ON o.store_id = s.id
-- WHERE DATE(o.created_at) = CURRENT_DATE
-- GROUP BY c.city, c.region
-- ON CONFLICT (city, date) DO UPDATE SET
--   vendor_count = EXCLUDED.vendor_count,
--   buyer_count = EXCLUDED.buyer_count,
--   total_transactions = EXCLUDED.total_transactions,
--   total_gmv = EXCLUDED.total_gmv;

-- ============================================================================
-- ÉTAPE 8: VÉRIFIER LES RLS POLICIES
-- ============================================================================

-- Dans Supabase Studio:
-- 1. Database → RLS
-- 2. Sélectionner chaque table
-- 3. Vérifier que les policies sont créées

-- Exemple pour tester une policy (en tant que user authentifié):
-- SELECT * FROM stores WHERE owner_id = auth.uid();
-- (Devrait retourner uniquement les stores du user)

-- ============================================================================
-- ÉTAPE 9: SEED DATA POUR TESTS (OPTIONNEL)
-- ============================================================================

-- Créer des super-users:
-- INSERT INTO users (phone, email, full_name, is_super_admin)
-- VALUES
--   ('+221771234567', 'admin@majay.com', 'Admin Majay', true),
--   ('+221771234568', 'support@majay.com', 'Support Majay', true);

-- Créer des vendeurs test:
-- INSERT INTO users (phone, email, full_name)
-- VALUES
--   ('+221771111111', 'vendeur1@test.com', 'Vendeur Test 1'),
--   ('+221772222222', 'vendeur2@test.com', 'Vendeur Test 2');

-- Créer des stores test:
-- INSERT INTO stores (owner_id, name, slug, subscription_plan, city, region)
-- SELECT 
--   id, 
--   'Boutique Test ' || ROW_NUMBER() OVER(), 
--   'boutique-test-' || ROW_NUMBER() OVER(),
--   'free',
--   'Dakar',
--   'Dakar'
-- FROM users WHERE phone LIKE '+22177%' LIMIT 2;

-- ============================================================================
-- NOTES IMPORTANTES
-- ============================================================================

-- 1. MULTI-TENANCY & RLS
--    - Toutes les queries doivent passer par auth.uid()
--    - Éviter les SELECT * sans WHERE pour multi-tenancy
--    - Tester les RLS policies en tant que différents users

-- 2. TRIGGERS & FUNCTIONS
--    - Les triggers s'exécutent automatiquement
--    - Test avec INSERT/UPDATE en tant que user standard
--    - Les triggers doivent gérer les edge cases (NULL, division by 0, etc.)

-- 3. PLAN LIMITS
--    - FREE: 7 produits, 3 photos/produit, 1 store
--    - PRO: Illimité, 10 photos/produit, 1 store
--    - ENTREPRISE: Illimité, 20 photos/produit, 5 stores

-- 4. TREND RADAR
--    - Agrégation anonyme des clics (product_id seulement)
--    - Snapshot quotidien via fonction aggregate_click_events_to_trend_data()
--    - Accessible uniquement aux plans ENTREPRISE

-- 5. GEO-ANALYTICS
--    - Heatmap via location_analytics (cross-tenant)
--    - Granularité: Ville
--    - Accessible uniquement aux plans ENTREPRISE

-- 6. PERFORMANCE
--    - Indexes composites pour filtrage multi-colonnes
--    - BRIN indexes pour timestamps (économe)
--    - Full-text search via GIN indexes

-- ============================================================================
