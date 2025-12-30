-- ============================================================================
-- MAJAY - SCHEMA SQL COMPLET POUR SUPABASE (PostgreSQL)
-- ============================================================================
-- Version: 1.0
-- Date: 2025-12-30
-- Description: Schéma multi-tenant avec Plans, Analytics, Geo-Analytics, 
--              Trend Radar, et Team Management
-- ============================================================================

-- 1. ENUM TYPES
-- ============================================================================

CREATE TYPE subscription_plan AS ENUM ('free', 'pro', 'entreprise');
CREATE TYPE order_status AS ENUM ('pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled');
CREATE TYPE sales_channel AS ENUM ('whatsapp', 'telegram', 'direct');
CREATE TYPE customer_segment AS ENUM ('champion', 'loyal', 'potential', 'at_risk', 'lost', 'new');
CREATE TYPE payment_status AS ENUM ('unpaid', 'partial', 'paid', 'overdue', 'refunded');
CREATE TYPE role_type AS ENUM ('owner', 'manager', 'agent', 'accountant');

-- 2. CORE TABLES
-- ============================================================================

-- 2.1 PLANS (Définition des abonnements)
CREATE TABLE plans (
  id BIGSERIAL PRIMARY KEY,
  name subscription_plan NOT NULL UNIQUE,
  annual_price BIGINT NOT NULL, -- En CFA (0 pour Free, 25000 pour Pro, 250000 pour Entreprise)
  max_products INT NOT NULL, -- 7 pour Free, -1 (illimité) pour Pro/Entreprise
  max_stores INT NOT NULL DEFAULT 1, -- 1 pour Free/Pro, 5 pour Entreprise
  max_photos_per_product INT NOT NULL DEFAULT 3, -- 3 pour Free, 10 pour Pro, 20 pour Entreprise
  max_team_members INT NOT NULL DEFAULT 1, -- 1 pour Free, 1 pour Pro, illimité pour Entreprise
  features JSONB NOT NULL, -- {whatsapp: true, crm: false, trend_radar: false, ...}
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO plans (name, annual_price, max_products, max_stores, max_photos_per_product, max_team_members, features)
VALUES
  ('free', 0, 7, 1, 3, 1, '{"whatsapp": true, "crm": false, "trend_radar": false, "geo_analytics": false, "relance": false, "multi_store": false}'::jsonb),
  ('pro', 25000, -1, 1, 10, 1, '{"whatsapp": true, "crm": true, "trend_radar": false, "geo_analytics": false, "relance": true, "multi_store": false}'::jsonb),
  ('entreprise', 250000, -1, 5, 20, -1, '{"whatsapp": true, "crm": true, "trend_radar": true, "geo_analytics": true, "relance": true, "multi_store": true}'::jsonb);

-- 2.2 USERS (Super Admins et Vendeurs)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phone VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(255),
  password_hash VARCHAR(255),
  full_name VARCHAR(255),
  role_type role_type NOT NULL DEFAULT 'owner',
  is_super_admin BOOLEAN NOT NULL DEFAULT false,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2.3 STORES (Boutiques)
CREATE TABLE stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE, -- URL identifier (visible en public)
  description TEXT,
  logo_url VARCHAR(500),
  cover_url VARCHAR(500),
  whatsapp_number VARCHAR(20),
  telegram_username VARCHAR(255),
  city VARCHAR(100),
  region VARCHAR(100),
  country VARCHAR(100) DEFAULT 'Senegal',
  latitude DECIMAL(10, 8), -- Pour géolocalisation
  longitude DECIMAL(11, 8),
  subscription_plan subscription_plan NOT NULL DEFAULT 'free',
  subscription_starts_at TIMESTAMP WITH TIME ZONE,
  subscription_expires_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  total_orders INT NOT NULL DEFAULT 0,
  total_revenue BIGINT NOT NULL DEFAULT 0, -- En CFA
  currency VARCHAR(3) NOT NULL DEFAULT 'XOF',
  theme_color VARCHAR(7) DEFAULT '#000000',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT subscription_plan_fk FOREIGN KEY (subscription_plan) REFERENCES plans(name)
);

-- Index pour performances
CREATE INDEX idx_stores_owner_id ON stores(owner_id);
CREATE INDEX idx_stores_slug ON stores(slug);
CREATE INDEX idx_stores_city ON stores(city);

-- 2.4 PRODUCTS (Catalogue)
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price BIGINT NOT NULL, -- En CFA
  compare_price BIGINT, -- Prix avant réduction
  currency VARCHAR(3) NOT NULL DEFAULT 'XOF',
  images TEXT[], -- Array of URLs
  category VARCHAR(100),
  stock INT NOT NULL DEFAULT 99,
  is_active BOOLEAN NOT NULL DEFAULT true,
  views_count INT NOT NULL DEFAULT 0,
  cart_adds_count INT NOT NULL DEFAULT 0,
  orders_count INT NOT NULL DEFAULT 0,
  tags TEXT[], -- Pour recherche
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_store_id ON products(store_id);
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_tags ON products USING GIN(tags);

-- 2.5 CUSTOMERS (Clients)
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255),
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(255),
  address TEXT,
  city VARCHAR(100),
  region VARCHAR(100),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  total_orders INT NOT NULL DEFAULT 0,
  total_spent BIGINT NOT NULL DEFAULT 0, -- En CFA
  last_order_date TIMESTAMP WITH TIME ZONE,
  customer_segment customer_segment NOT NULL DEFAULT 'new',
  favorite_category VARCHAR(100),
  private_notes TEXT,
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_customers_store_id ON customers(store_id);
CREATE INDEX idx_customers_phone ON customers(phone);
CREATE INDEX idx_customers_city ON customers(city);
CREATE INDEX idx_customers_segment ON customers(customer_segment);

-- 2.6 ORDERS (Commandes)
CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES customers(id) ON DELETE SET NULL,
  order_number VARCHAR(50) NOT NULL UNIQUE,
  customer_name VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  customer_address TEXT,
  customer_city VARCHAR(100),
  items JSONB NOT NULL, -- [{product_id, product_name, product_image, quantity, unit_price, total}, ...]
  subtotal BIGINT NOT NULL, -- En CFA
  delivery_fee BIGINT NOT NULL DEFAULT 0,
  total BIGINT NOT NULL, -- En CFA (subtotal + delivery_fee - discount)
  discount_amount BIGINT NOT NULL DEFAULT 0,
  currency VARCHAR(3) NOT NULL DEFAULT 'XOF',
  status order_status NOT NULL DEFAULT 'pending',
  source sales_channel NOT NULL,
  notes TEXT,
  delivered_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_store_id ON orders(store_id);
CREATE INDEX idx_orders_customer_id ON orders(customer_id);
CREATE INDEX idx_orders_customer_phone ON orders(customer_phone);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at);

-- 3. ANALYTICS & TREND RADAR
-- ============================================================================

-- 3.1 CLICK EVENTS (Événements non-persistants pour agrégation)
-- Note: Cette table peut être nettoyée après agrégation dans TrendData
CREATE TABLE click_events (
  id BIGSERIAL PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  customer_city VARCHAR(100),
  customer_region VARCHAR(100),
  event_type VARCHAR(50), -- 'view', 'cart_add', 'purchase'
  session_id VARCHAR(255), -- Pour tracker une session unique
  ip_hash VARCHAR(255), -- Hash de l'IP pour anonymisation
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_click_events_product_id ON click_events(product_id);
CREATE INDEX idx_click_events_store_id ON click_events(store_id);
CREATE INDEX idx_click_events_created_at ON click_events(created_at);

-- 3.2 TREND DATA (Données anonymisées agrégées pour Trend Radar)
-- Cette table alimentée par une fonction nightly ETL
CREATE TABLE trend_data (
  id BIGSERIAL PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  product_name VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  click_count INT NOT NULL DEFAULT 0,
  cart_add_count INT NOT NULL DEFAULT 0,
  order_count INT NOT NULL DEFAULT 0,
  top_city VARCHAR(100), -- Ville avec le plus de clics
  price BIGINT, -- Prix du produit au moment du snapshot
  rank_in_category INT, -- Classement dans sa catégorie
  rank_globally INT, -- Classement global
  trend_direction VARCHAR(20), -- 'up', 'down', 'stable'
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_trend_data_snapshot_date ON trend_data(snapshot_date);
CREATE INDEX idx_trend_data_category ON trend_data(category);
CREATE INDEX idx_trend_data_rank ON trend_data(rank_globally);

-- 3.3 PRODUCT ANALYTICS (Analytics par produit)
CREATE TABLE product_analytics (
  id BIGSERIAL PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  views INT NOT NULL DEFAULT 0,
  cart_adds INT NOT NULL DEFAULT 0,
  purchases INT NOT NULL DEFAULT 0,
  revenue BIGINT NOT NULL DEFAULT 0, -- En CFA
  avg_session_duration INT, -- En secondes
  conversion_rate DECIMAL(5, 2), -- En pourcentage
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(store_id, product_id, date)
);

CREATE INDEX idx_product_analytics_store_id ON product_analytics(store_id);
CREATE INDEX idx_product_analytics_product_id ON product_analytics(product_id);
CREATE INDEX idx_product_analytics_date ON product_analytics(date);

-- 4. GEO-ANALYTICS
-- ============================================================================

-- 4.1 CUSTOMER LOCATION TRACKING
CREATE TABLE customer_locations (
  id BIGSERIAL PRIMARY KEY,
  customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
  city VARCHAR(100) NOT NULL,
  region VARCHAR(100),
  country VARCHAR(100) DEFAULT 'Senegal',
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  visit_count INT NOT NULL DEFAULT 1,
  last_visit TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_customer_locations_customer_id ON customer_locations(customer_id);
CREATE INDEX idx_customer_locations_city ON customer_locations(city);

-- 4.2 REGIONAL STATS (Statistiques agrégées par région)
CREATE TABLE regional_stats (
  id BIGSERIAL PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  city VARCHAR(100) NOT NULL,
  region VARCHAR(100),
  active_customers INT NOT NULL DEFAULT 0,
  total_orders INT NOT NULL DEFAULT 0,
  total_revenue BIGINT NOT NULL DEFAULT 0, -- En CFA
  avg_order_value BIGINT NOT NULL DEFAULT 0,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(store_id, city, date)
);

CREATE INDEX idx_regional_stats_store_id ON regional_stats(store_id);
CREATE INDEX idx_regional_stats_city ON regional_stats(city);

-- 4.3 LOCATION ANALYTICS (Pour Heatmap)
CREATE TABLE location_analytics (
  id BIGSERIAL PRIMARY KEY,
  city VARCHAR(100) NOT NULL,
  region VARCHAR(100),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  vendor_count INT NOT NULL DEFAULT 0, -- Nombre de vendeurs actifs
  buyer_count INT NOT NULL DEFAULT 0, -- Nombre d'acheteurs actifs
  total_transactions INT NOT NULL DEFAULT 0,
  total_gmv BIGINT NOT NULL DEFAULT 0, -- Gross Merchandise Value en CFA
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(city, date)
);

CREATE INDEX idx_location_analytics_city ON location_analytics(city);
CREATE INDEX idx_location_analytics_date ON location_analytics(date);

-- 5. TEAM & PERMISSIONS
-- ============================================================================

-- 5.1 TEAM MEMBERS (Agents/Collaborateurs)
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role role_type NOT NULL DEFAULT 'agent',
  habilitations JSONB, -- {orders: true, products: false, customers: true, ...}
  is_active BOOLEAN NOT NULL DEFAULT true,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  last_activity TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(store_id, user_id)
);

CREATE INDEX idx_team_members_store_id ON team_members(store_id);
CREATE INDEX idx_team_members_user_id ON team_members(user_id);

-- 6. SUBSCRIPTIONS & BILLING
-- ============================================================================

-- 6.1 SUBSCRIPTIONS (Historique des abonnements)
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  plan_name subscription_plan NOT NULL REFERENCES plans(name),
  annual_price BIGINT NOT NULL, -- Prix à l'achat
  starts_at TIMESTAMP WITH TIME ZONE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  auto_renew BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_subscriptions_store_id ON subscriptions(store_id);
CREATE INDEX idx_subscriptions_expires_at ON subscriptions(expires_at);

-- 6.2 INVOICES (Factures)
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES subscriptions(id) ON DELETE SET NULL,
  invoice_number VARCHAR(50) NOT NULL UNIQUE,
  amount BIGINT NOT NULL, -- En CFA
  currency VARCHAR(3) NOT NULL DEFAULT 'XOF',
  payment_status payment_status NOT NULL DEFAULT 'unpaid',
  issued_at TIMESTAMP WITH TIME ZONE NOT NULL,
  due_at TIMESTAMP WITH TIME ZONE NOT NULL,
  paid_at TIMESTAMP WITH TIME ZONE,
  description TEXT,
  line_items JSONB, -- [{description, quantity, unit_price, total}, ...]
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_invoices_store_id ON invoices(store_id);
CREATE INDEX idx_invoices_payment_status ON invoices(payment_status);
CREATE INDEX idx_invoices_issued_at ON invoices(issued_at);

-- 6.3 PAYMENTS (Paiements)
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
  amount BIGINT NOT NULL, -- En CFA
  currency VARCHAR(3) NOT NULL DEFAULT 'XOF',
  payment_method VARCHAR(50), -- 'wave', 'orange_money', 'bank_transfer', etc.
  reference VARCHAR(255), -- Transaction ID du provider
  status payment_status NOT NULL DEFAULT 'unpaid',
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_invoice_id ON payments(invoice_id);
CREATE INDEX idx_payments_store_id ON payments(store_id);
CREATE INDEX idx_payments_status ON payments(status);

-- 7. AUDIT & LOGS
-- ============================================================================

CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  store_id UUID REFERENCES stores(id) ON DELETE SET NULL,
  action VARCHAR(255) NOT NULL, -- 'create_product', 'update_order', etc.
  entity_type VARCHAR(100), -- 'product', 'order', 'customer'
  entity_id VARCHAR(255),
  old_values JSONB,
  new_values JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_store_id ON audit_logs(store_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- ============================================================================
-- 8. FUNCTIONS & TRIGGERS
-- ============================================================================

-- 8.1 FONCTION: Vérifier limite de produits par plan
CREATE OR REPLACE FUNCTION check_product_limit()
RETURNS TRIGGER AS $$
DECLARE
  v_plan subscription_plan;
  v_max_products INT;
  v_product_count INT;
BEGIN
  -- Récupérer le plan du store
  SELECT subscription_plan INTO v_plan FROM stores WHERE id = NEW.store_id;
  
  -- Récupérer la limite de produits du plan
  SELECT max_products INTO v_max_products FROM plans WHERE name = v_plan;
  
  -- Si la limite est -1 (illimité), passer
  IF v_max_products = -1 THEN
    RETURN NEW;
  END IF;
  
  -- Compter les produits existants
  SELECT COUNT(*) INTO v_product_count FROM products WHERE store_id = NEW.store_id AND is_active = true;
  
  -- Vérifier la limite
  IF v_product_count >= v_max_products THEN
    RAISE EXCEPTION 'Plan % permet maximum % produits. Limit reached.', v_plan, v_max_products;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Appliquer check_product_limit avant insertion
CREATE TRIGGER trigger_check_product_limit
BEFORE INSERT ON products
FOR EACH ROW
EXECUTE FUNCTION check_product_limit();

-- 8.2 FONCTION: Vérifier limite de photos par plan
CREATE OR REPLACE FUNCTION check_photos_limit()
RETURNS TRIGGER AS $$
DECLARE
  v_plan subscription_plan;
  v_max_photos INT;
  v_photo_count INT;
BEGIN
  -- Récupérer le plan du store
  SELECT subscription_plan INTO v_plan FROM stores WHERE id = NEW.store_id;
  
  -- Récupérer la limite de photos du plan
  SELECT max_photos_per_product INTO v_max_photos FROM plans WHERE name = v_plan;
  
  -- Compter les photos
  v_photo_count := ARRAY_LENGTH(NEW.images, 1);
  
  IF v_photo_count IS NULL THEN
    v_photo_count := 0;
  END IF;
  
  -- Vérifier la limite
  IF v_photo_count > v_max_photos THEN
    RAISE EXCEPTION 'Plan % permet maximum % photos par produit. You have %.', v_plan, v_max_photos, v_photo_count;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Appliquer check_photos_limit
CREATE TRIGGER trigger_check_photos_limit
BEFORE INSERT OR UPDATE ON products
FOR EACH ROW
EXECUTE FUNCTION check_photos_limit();

-- 8.3 FONCTION: Vérifier limite de stores par plan
CREATE OR REPLACE FUNCTION check_multi_store_limit()
RETURNS TRIGGER AS $$
DECLARE
  v_plan subscription_plan;
  v_max_stores INT;
  v_store_count INT;
  v_owner_id UUID;
BEGIN
  -- Récupérer le plan du nouveau store
  v_plan := NEW.subscription_plan;
  
  -- Récupérer la limite de stores du plan
  SELECT max_stores INTO v_max_stores FROM plans WHERE name = v_plan;
  
  -- Si la limite est -1 (illimité), passer
  IF v_max_stores = -1 THEN
    RETURN NEW;
  END IF;
  
  -- Compter les stores existants du propriétaire
  SELECT COUNT(*) INTO v_store_count FROM stores WHERE owner_id = NEW.owner_id AND is_active = true;
  
  -- Vérifier la limite
  IF v_store_count >= v_max_stores THEN
    RAISE EXCEPTION 'Plan % allows maximum % stores. Limit reached.', v_plan, v_max_stores;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Appliquer check_multi_store_limit
CREATE TRIGGER trigger_check_multi_store_limit
BEFORE INSERT ON stores
FOR EACH ROW
WHEN (NEW.owner_id IS NOT NULL)
EXECUTE FUNCTION check_multi_store_limit();

-- 8.4 FONCTION: Mettre à jour total_orders et total_revenue du store
CREATE OR REPLACE FUNCTION update_store_metrics()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'delivered' AND OLD.status != 'delivered' THEN
    UPDATE stores 
    SET total_orders = total_orders + 1,
        total_revenue = total_revenue + NEW.total,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.store_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Mettre à jour store metrics
CREATE TRIGGER trigger_update_store_metrics
AFTER UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION update_store_metrics();

-- 8.5 FONCTION: Mettre à jour customer metrics
CREATE OR REPLACE FUNCTION update_customer_metrics()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'delivered' THEN
    UPDATE customers 
    SET total_orders = total_orders + 1,
        total_spent = total_spent + NEW.total,
        last_order_date = CURRENT_TIMESTAMP,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.customer_id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: Mettre à jour customer metrics
CREATE TRIGGER trigger_update_customer_metrics
AFTER INSERT ON orders
FOR EACH ROW
WHEN (NEW.customer_id IS NOT NULL AND NEW.status = 'delivered')
EXECUTE FUNCTION update_customer_metrics();

-- 8.6 FONCTION: Agrégation des clics pour Trend Radar (snapshot quotidien)
CREATE OR REPLACE FUNCTION aggregate_click_events_to_trend_data()
RETURNS void AS $$
BEGIN
  INSERT INTO trend_data (product_id, product_name, category, click_count, cart_add_count, order_count, top_city, price, snapshot_date)
  SELECT
    p.id,
    p.name,
    p.category,
    COALESCE(SUM(CASE WHEN ce.event_type = 'view' THEN 1 ELSE 0 END), 0),
    COALESCE(SUM(CASE WHEN ce.event_type = 'cart_add' THEN 1 ELSE 0 END), 0),
    COALESCE(SUM(CASE WHEN ce.event_type = 'purchase' THEN 1 ELSE 0 END), 0),
    MODE() WITHIN GROUP (ORDER BY ce.customer_city),
    p.price,
    CURRENT_DATE
  FROM products p
  LEFT JOIN click_events ce ON p.id = ce.product_id 
    AND ce.created_at >= CURRENT_DATE 
    AND ce.created_at < CURRENT_DATE + INTERVAL '1 day'
  WHERE p.is_active = true
  GROUP BY p.id, p.name, p.category, p.price
  ON CONFLICT (product_id, snapshot_date) DO UPDATE SET
    click_count = EXCLUDED.click_count,
    cart_add_count = EXCLUDED.cart_add_count,
    order_count = EXCLUDED.order_count,
    top_city = EXCLUDED.top_city;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- 9. ROW LEVEL SECURITY (RLS) - Multi-Tenancy
-- ============================================================================

-- Activer RLS sur toutes les tables
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE regional_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- POLITIQUE RLS: Stores
-- Un utilisateur ne peut voir que ses propres stores
-- ============================================================================
CREATE POLICY stores_select_own ON stores FOR SELECT
  USING (
    owner_id = auth.uid() 
    OR EXISTS (SELECT 1 FROM team_members WHERE store_id = stores.id AND user_id = auth.uid())
  );

CREATE POLICY stores_insert_own ON stores FOR INSERT
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY stores_update_own ON stores FOR UPDATE
  USING (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM team_members WHERE store_id = stores.id AND user_id = auth.uid() AND role IN ('owner', 'manager')))
  WITH CHECK (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM team_members WHERE store_id = stores.id AND user_id = auth.uid() AND role IN ('owner', 'manager')));

CREATE POLICY stores_delete_own ON stores FOR DELETE
  USING (owner_id = auth.uid());

-- ============================================================================
-- POLITIQUE RLS: Products
-- Un utilisateur ne peut accéder qu'aux produits de ses stores
-- ============================================================================
CREATE POLICY products_select_own ON products FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM team_members WHERE store_id = stores.id AND user_id = auth.uid())))
  );

CREATE POLICY products_insert_own ON products FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND owner_id = auth.uid())
  );

CREATE POLICY products_update_own ON products FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM team_members WHERE store_id = stores.id AND user_id = auth.uid())))
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM team_members WHERE store_id = stores.id AND user_id = auth.uid())))
  );

-- ============================================================================
-- POLITIQUE RLS: Customers
-- Un utilisateur ne peut voir que les clients de ses stores
-- ============================================================================
CREATE POLICY customers_select_own ON customers FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM team_members WHERE store_id = stores.id AND user_id = auth.uid())))
  );

CREATE POLICY customers_insert_own ON customers FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND owner_id = auth.uid())
  );

-- ============================================================================
-- POLITIQUE RLS: Orders
-- Un utilisateur ne peut voir que les commandes de ses stores
-- ============================================================================
CREATE POLICY orders_select_own ON orders FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM team_members WHERE store_id = stores.id AND user_id = auth.uid())))
  );

CREATE POLICY orders_insert_own ON orders FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND owner_id = auth.uid())
  );

-- ============================================================================
-- POLITIQUE RLS: Product Analytics, Regional Stats, Invoices, Payments
-- (Même pattern que Orders)
-- ============================================================================
CREATE POLICY product_analytics_select_own ON product_analytics FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM team_members WHERE store_id = stores.id AND user_id = auth.uid())))
  );

CREATE POLICY regional_stats_select_own ON regional_stats FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM team_members WHERE store_id = stores.id AND user_id = auth.uid())))
  );

CREATE POLICY invoices_select_own ON invoices FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM team_members WHERE store_id = stores.id AND user_id = auth.uid())))
  );

CREATE POLICY payments_select_own ON payments FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND (owner_id = auth.uid() OR EXISTS (SELECT 1 FROM team_members WHERE store_id = stores.id AND user_id = auth.uid())))
  );

-- ============================================================================
-- POLITIQUE RLS: Team Members
-- Un utilisateur ne peut voir/gérer que les membres de ses teams
-- ============================================================================
CREATE POLICY team_members_select_own ON team_members FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND owner_id = auth.uid())
  );

CREATE POLICY team_members_insert_own ON team_members FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM stores WHERE id = store_id AND owner_id = auth.uid())
  );

-- ============================================================================
-- POLITIQUE RLS: Audit Logs
-- SuperAdmins voient tout, users voient leurs propres logs
-- ============================================================================
CREATE POLICY audit_logs_select_own ON audit_logs FOR SELECT
  USING (
    user_id = auth.uid()
    OR EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND is_super_admin = true)
  );

-- ============================================================================
-- 10. VIEWS UTILES
-- ============================================================================

-- Vue: Dashboard des stores actifs avec abonnements
CREATE OR REPLACE VIEW v_active_stores_with_plans AS
SELECT
  s.id,
  s.name,
  s.slug,
  s.owner_id,
  s.subscription_plan,
  s.subscription_expires_at,
  p.annual_price,
  s.total_orders,
  s.total_revenue,
  s.created_at
FROM stores s
LEFT JOIN plans p ON s.subscription_plan = p.name
WHERE s.is_active = true;

-- Vue: Top Products par clics (pour Trend Radar)
CREATE OR REPLACE VIEW v_trending_products AS
SELECT
  td.product_id,
  td.product_name,
  td.category,
  td.click_count,
  td.cart_add_count,
  td.order_count,
  td.top_city,
  td.rank_globally,
  td.snapshot_date
FROM trend_data td
WHERE td.snapshot_date = CURRENT_DATE
ORDER BY td.rank_globally ASC
LIMIT 100;

-- Vue: Heatmap des villes actives
CREATE OR REPLACE VIEW v_city_heatmap AS
SELECT
  la.city,
  la.region,
  la.latitude,
  la.longitude,
  la.vendor_count,
  la.buyer_count,
  la.total_gmv,
  la.date
FROM location_analytics la
WHERE la.date = CURRENT_DATE
ORDER BY la.total_gmv DESC;

-- ============================================================================
-- 11. INDEXES ADDITIONNELS POUR PERFORMANCE
-- ============================================================================

-- Index pour recherche rapide
CREATE INDEX idx_products_search ON products USING GIN(to_tsvector('french', name || ' ' || COALESCE(description, '')));
CREATE INDEX idx_customers_search ON customers USING GIN(to_tsvector('french', first_name || ' ' || COALESCE(last_name, '')));

-- Index composites pour filtrage multi-colonnes
CREATE INDEX idx_orders_store_status ON orders(store_id, status);
CREATE INDEX idx_products_store_active ON products(store_id, is_active);
CREATE INDEX idx_customers_store_segment ON customers(store_id, customer_segment);
CREATE INDEX idx_click_events_product_date ON click_events(product_id, created_at);

-- Index BRIN pour timestamps (économe en espace)
CREATE INDEX idx_orders_created_brin ON orders USING BRIN(created_at);
CREATE INDEX idx_click_events_created_brin ON click_events USING BRIN(created_at);

-- ============================================================================
-- FIN DU SCHEMA
-- ============================================================================
