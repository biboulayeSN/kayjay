-- ============================================================================
-- API QUERIES & PROCEDURES - Majay Supabase
-- ============================================================================
-- Document: Queries réutilisables pour l'intégration Frontend
-- Usage: Importer ces fonctions dans votre code Next.js / Supabase JS Client
-- ============================================================================

-- ============================================================================
-- 1. QUERIES POUR VENDEUR (Dashboard)
-- ============================================================================

-- Query 1.1: Récupérer les infos du store actuel
--
-- SELECT id, name, slug, subscription_plan, total_orders, total_revenue, 
--        subscription_expires_at, created_at
-- FROM stores
-- WHERE owner_id = auth.uid() AND is_active = true
-- LIMIT 1;

-- Query 1.2: Récupérer tous les produits du store
--
-- SELECT id, name, price, compare_price, category, stock, images,
--        views_count, cart_adds_count, orders_count
-- FROM products
-- WHERE store_id = (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1)
--   AND is_active = true
-- ORDER BY created_at DESC;

-- Query 1.3: Récupérer les analytics produit (jour/semaine/mois)
--
-- SELECT date, SUM(views) as total_views, SUM(cart_adds) as total_carts,
--        SUM(purchases) as total_purchases, SUM(revenue) as revenue,
--        ROUND(100.0 * SUM(purchases) / NULLIF(SUM(views), 0), 2) as conversion_rate
-- FROM product_analytics
-- WHERE store_id = (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1)
--   AND date >= CURRENT_DATE - INTERVAL '30 days'
-- GROUP BY date
-- ORDER BY date DESC;

-- Query 1.4: Récupérer les commandes récentes
--
-- SELECT id, order_number, customer_name, customer_phone, total, status,
--        source, created_at
-- FROM orders
-- WHERE store_id = (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1)
-- ORDER BY created_at DESC
-- LIMIT 50;

-- Query 1.5: Récupérer les clients (CRM)
--
-- SELECT id, first_name, last_name, phone, city, total_orders, 
--        total_spent, last_order_date, customer_segment
-- FROM customers
-- WHERE store_id = (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1)
-- ORDER BY total_spent DESC;

-- Query 1.6: Statistiques générales du store (KPIs)
--
-- SELECT
--   (SELECT COUNT(*) FROM products WHERE store_id = stores.id AND is_active) as total_products,
--   (SELECT COUNT(*) FROM customers WHERE store_id = stores.id) as total_customers,
--   (SELECT COUNT(*) FROM orders WHERE store_id = stores.id AND status = 'delivered') as delivered_orders,
--   (SELECT SUM(total) FROM orders WHERE store_id = stores.id AND status = 'delivered') as total_gmv,
--   (SELECT AVG(total) FROM orders WHERE store_id = stores.id AND status = 'delivered') as avg_order_value,
--   stores.subscription_plan,
--   stores.subscription_expires_at
-- FROM stores
-- WHERE owner_id = auth.uid()
-- LIMIT 1;

-- ============================================================================
-- 2. QUERIES POUR CLIENT/ACHETEUR (Boutique publique)
-- ============================================================================

-- Query 2.1: Récupérer un store par slug (public)
--
-- SELECT id, name, slug, logo_url, cover_url, description, whatsapp_number,
--        telegram_username, theme_color
-- FROM stores
-- WHERE slug = $1 AND is_active = true;

-- Query 2.2: Récupérer tous les produits d'une boutique (public)
--
-- SELECT id, name, price, compare_price, category, images, stock
-- FROM products
-- WHERE store_id = $1 AND is_active = true AND stock > 0
-- ORDER BY created_at DESC;

-- Query 2.3: Rechercher des produits (public)
--
-- SELECT id, name, price, compare_price, category, images
-- FROM products
-- WHERE store_id = $1
--   AND (name ILIKE '%' || $2 || '%' OR description ILIKE '%' || $2 || '%'
--        OR category ILIKE '%' || $2 || '%')
--   AND is_active = true
-- ORDER BY ts_rank(to_tsvector('french', name || ' ' || COALESCE(description, '')),
--          plainto_tsquery('french', $2)) DESC;

-- Query 2.4: Enregistrer un clic produit (analytics)
--
-- INSERT INTO click_events (product_id, store_id, event_type, session_id, customer_city)
-- VALUES ($1, $2, $3, $4, $5);

-- ============================================================================
-- 3. QUERIES POUR TREND RADAR (Plan ENTREPRISE)
-- ============================================================================

-- Query 3.1: Top 100 produits trending globalement
--
-- SELECT product_id, product_name, category, click_count, cart_add_count,
--        order_count, top_city, rank_globally, snapshot_date
-- FROM trend_data
-- WHERE snapshot_date = CURRENT_DATE
-- ORDER BY rank_globally ASC
-- LIMIT 100;

-- Query 3.2: Top produits par catégorie
--
-- SELECT product_id, product_name, category, click_count, rank_in_category
-- FROM trend_data
-- WHERE snapshot_date = CURRENT_DATE
--   AND category = $1
-- ORDER BY rank_in_category ASC
-- LIMIT 20;

-- Query 3.3: Produits avec trend haussier (up)
--
-- SELECT product_id, product_name, category, rank_globally, trend_direction
-- FROM trend_data
-- WHERE snapshot_date = CURRENT_DATE
--   AND trend_direction = 'up'
-- ORDER BY rank_globally ASC
-- LIMIT 50;

-- ============================================================================
-- 4. QUERIES POUR GEO-ANALYTICS (Plan ENTREPRISE)
-- ============================================================================

-- Query 4.1: Heatmap des villes actives (pour afficher sur carte)
--
-- SELECT city, region, latitude, longitude, vendor_count, buyer_count,
--        total_gmv, date
-- FROM location_analytics
-- WHERE date = CURRENT_DATE
-- ORDER BY total_gmv DESC;

-- Query 4.2: Stats régionales pour un store
--
-- SELECT city, region, active_customers, total_orders, total_revenue,
--        ROUND(total_revenue::numeric / NULLIF(total_orders, 0), 0) as avg_order_value
-- FROM regional_stats
-- WHERE store_id = (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1)
--   AND date = CURRENT_DATE
-- ORDER BY total_revenue DESC;

-- Query 4.3: Top 10 villes pour un store
--
-- SELECT city, SUM(total_orders) as orders, SUM(total_revenue) as revenue
-- FROM regional_stats
-- WHERE store_id = $1
--   AND date >= CURRENT_DATE - INTERVAL '30 days'
-- GROUP BY city
-- ORDER BY revenue DESC
-- LIMIT 10;

-- ============================================================================
-- 5. QUERIES POUR CRM & RELANCE (Plan PRO+)
-- ============================================================================

-- Query 5.1: Clients inactifs (> 30 jours) pour relance
--
-- SELECT id, first_name, last_name, phone, last_order_date
-- FROM customers
-- WHERE store_id = (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1)
--   AND (last_order_date IS NULL OR last_order_date < CURRENT_TIMESTAMP - INTERVAL '30 days')
--   AND customer_segment IN ('at_risk', 'lost');

-- Query 5.2: Top clients par lifetime value
--
-- SELECT id, first_name, last_name, phone, total_orders, total_spent,
--        customer_segment, last_order_date
-- FROM customers
-- WHERE store_id = (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1)
-- ORDER BY total_spent DESC
-- LIMIT 20;

-- Query 5.3: Historique de commandes d'un client
--
-- SELECT id, order_number, total, status, source, created_at
-- FROM orders
-- WHERE customer_id = $1 AND store_id = $2
-- ORDER BY created_at DESC;

-- ============================================================================
-- 6. QUERIES POUR TEAM MANAGEMENT (Plan ENTREPRISE)
-- ============================================================================

-- Query 6.1: Récupérer tous les membres de l'équipe
--
-- SELECT tm.id, tm.user_id, u.phone, u.full_name, tm.role, 
--        tm.habilitations, tm.is_active, tm.joined_at
-- FROM team_members tm
-- JOIN users u ON tm.user_id = u.id
-- WHERE tm.store_id = (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1)
-- ORDER BY tm.joined_at DESC;

-- Query 6.2: Ajouter un agent avec habilitations restreintes
--
-- INSERT INTO team_members (store_id, user_id, role, habilitations)
-- VALUES (
--   $1, 
--   $2, 
--   'agent',
--   '{"orders": true, "products": false, "customers": true, "analytics": false}'::jsonb
-- );

-- ============================================================================
-- 7. QUERIES POUR SUBSCRIPTION & BILLING
-- ============================================================================

-- Query 7.1: Récupérer l'abonnement actuel
--
-- SELECT s.id, s.plan_name, s.annual_price, s.starts_at, s.expires_at,
--        CASE WHEN s.expires_at < CURRENT_TIMESTAMP THEN 'expired' ELSE 'active' END as status
-- FROM subscriptions s
-- WHERE s.store_id = (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1)
--   AND s.is_active = true
-- ORDER BY s.starts_at DESC
-- LIMIT 1;

-- Query 7.2: Historique des factures
--
-- SELECT id, invoice_number, amount, payment_status, issued_at, due_at, paid_at
-- FROM invoices
-- WHERE store_id = (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1)
-- ORDER BY issued_at DESC;

-- Query 7.3: Récupérer une facture avec détails
--
-- SELECT id, invoice_number, amount, payment_status, issued_at, due_at,
--        line_items, notes
-- FROM invoices
-- WHERE id = $1
--   AND store_id = (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1);

-- ============================================================================
-- 8. MUTATIONS (INSERT/UPDATE/DELETE)
-- ============================================================================

-- Mutation 8.1: Créer un nouveau produit
--
-- INSERT INTO products (store_id, name, description, price, category, images)
-- VALUES (
--   (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1),
--   $1, $2, $3, $4, $5
-- )
-- RETURNING id, name, price;

-- Mutation 8.2: Mettre à jour un produit
--
-- UPDATE products
-- SET name = $2, description = $3, price = $4, images = $5, 
--     updated_at = CURRENT_TIMESTAMP
-- WHERE id = $1 
--   AND store_id = (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1)
-- RETURNING id, name, price;

-- Mutation 8.3: Créer une commande (depuis client)
--
-- INSERT INTO orders (store_id, customer_id, order_number, customer_name,
--                     customer_phone, customer_address, items, subtotal, 
--                     delivery_fee, total, source, status)
-- VALUES (
--   $1, $2, 'ORD-' || DATE_FORMAT(NOW(), '%s'),
--   $3, $4, $5, $6, $7, $8, $9, 'whatsapp', 'pending'
-- )
-- RETURNING id, order_number;

-- Mutation 8.4: Mettre à jour le statut d'une commande
--
-- UPDATE orders
-- SET status = $2, updated_at = CURRENT_TIMESTAMP
-- WHERE id = $1
--   AND store_id = (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1)
-- RETURNING id, status, updated_at;

-- Mutation 8.5: Créer ou mettre à jour un client
--
-- INSERT INTO customers (store_id, first_name, last_name, phone, email, address, city)
-- VALUES (
--   (SELECT id FROM stores WHERE owner_id = auth.uid() LIMIT 1),
--   $1, $2, $3, $4, $5, $6
-- )
-- ON CONFLICT (store_id, phone) DO UPDATE SET
--   first_name = EXCLUDED.first_name,
--   last_name = EXCLUDED.last_name,
--   email = EXCLUDED.email,
--   address = EXCLUDED.address,
--   city = EXCLUDED.city,
--   updated_at = CURRENT_TIMESTAMP
-- RETURNING id;

-- ============================================================================
-- 9. PROCEDURES / FUNCTIONS UTILES
-- ============================================================================

-- Function 9.1: Récupérer les stats du store en un seul appel
--
-- CREATE OR REPLACE FUNCTION get_store_stats(p_store_id UUID)
-- RETURNS TABLE (
--   total_products BIGINT,
--   total_customers BIGINT,
--   delivered_orders BIGINT,
--   total_gmv BIGINT,
--   avg_order_value NUMERIC,
--   plan subscription_plan,
--   expires_at TIMESTAMP WITH TIME ZONE
-- ) AS $$
-- SELECT
--   COUNT(DISTINCT p.id),
--   COUNT(DISTINCT c.id),
--   COUNT(DISTINCT o.id) FILTER (WHERE o.status = 'delivered'),
--   COALESCE(SUM(o.total) FILTER (WHERE o.status = 'delivered'), 0),
--   COALESCE(AVG(o.total) FILTER (WHERE o.status = 'delivered'), 0),
--   s.subscription_plan,
--   s.subscription_expires_at
-- FROM stores s
-- LEFT JOIN products p ON p.store_id = s.id
-- LEFT JOIN customers c ON c.store_id = s.id
-- LEFT JOIN orders o ON o.store_id = s.id
-- WHERE s.id = p_store_id
-- GROUP BY s.id, s.subscription_plan, s.subscription_expires_at;
-- $$ LANGUAGE SQL STABLE;

-- Usage:
-- SELECT * FROM get_store_stats('your-store-uuid');

-- Function 9.2: Mettre à jour les segments clients (RFM)
--
-- CREATE OR REPLACE FUNCTION update_customer_segments(p_store_id UUID)
-- RETURNS void AS $$
-- UPDATE customers c
-- SET customer_segment = CASE
--   WHEN total_orders = 0 THEN 'new'::customer_segment
--   WHEN total_orders > 10 AND total_spent > 500000 THEN 'champion'::customer_segment
--   WHEN total_orders > 5 AND total_spent > 200000 THEN 'loyal'::customer_segment
--   WHEN total_orders > 0 AND total_spent > 50000 THEN 'potential'::customer_segment
--   WHEN last_order_date < CURRENT_TIMESTAMP - INTERVAL '90 days' THEN 'at_risk'::customer_segment
--   WHEN last_order_date < CURRENT_TIMESTAMP - INTERVAL '180 days' THEN 'lost'::customer_segment
--   ELSE 'potential'::customer_segment
-- END
-- WHERE store_id = p_store_id;
-- $$ LANGUAGE SQL;

-- Usage:
-- SELECT update_customer_segments('your-store-uuid');

-- ============================================================================
-- 10. INTEGRATION AVEC SUPABASE JS CLIENT
-- ============================================================================

-- Exemple TypeScript/JavaScript pour Next.js:
--
-- import { createClient } from '@supabase/supabase-js'
-- 
-- const supabase = createClient(SUPABASE_URL, SUPABASE_KEY)
-- 
-- // Query: Récupérer les produits
-- const { data: products, error } = await supabase
--   .from('products')
--   .select('*')
--   .eq('store_id', storeId)
--   .order('created_at', { ascending: false })
-- 
-- // Mutation: Créer un produit
-- const { data: newProduct, error } = await supabase
--   .from('products')
--   .insert({
--     store_id: storeId,
--     name: 'Produit test',
--     price: 5000,
--     category: 'Électronique'
--   })
--   .select()
-- 
-- // RPC: Appeler une fonction
-- const { data, error } = await supabase.rpc('get_store_stats', {
--   p_store_id: storeId
-- })

-- ============================================================================
-- 11. BEST PRACTICES
-- ============================================================================

-- 1. TOUJOURS utiliser auth.uid() dans les WHERE clauses
-- 2. ÉVITER les SELECT * - Spécifier les colonnes
-- 3. UTILISER les indexes composites pour les filtres multiples
-- 4. PAGINER les résultats avec LIMIT/OFFSET
-- 5. UTILISER les RLS policies - Ne pas bypasser avec service_role
-- 6. CACHE les résultats côté frontend (React Query, SWR)
-- 7. UTILISER les transactions pour les mutations multi-tables
-- 8. LOG les mutations importantes dans audit_logs
-- 9. UTILISER les materialized views pour les dashboards lourds
-- 10. MONITORER les performances avec pg_stat_statements

-- ============================================================================
