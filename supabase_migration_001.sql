-- ============================================================================
-- SUPABASE MIGRATIONS - Majay Database Setup
-- ============================================================================
-- File: supabase/migrations/20251230_001_init_schema.sql
-- Description: Initial database schema for Majay platform
-- ============================================================================

-- Step 1: Create extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS pgtrgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Step 2: Create custom functions for full-text search
CREATE OR REPLACE FUNCTION french_unaccent(text)
RETURNS text AS 'unaccent', 'unaccent_init'
LANGUAGE c IMMUTABLE;

-- Step 3: Create ENUM types
CREATE TYPE public.subscription_plan AS ENUM ('free', 'pro', 'entreprise');
CREATE TYPE public.order_status AS ENUM ('pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled');
CREATE TYPE public.sales_channel AS ENUM ('whatsapp', 'telegram', 'direct');
CREATE TYPE public.customer_segment AS ENUM ('champion', 'loyal', 'potential', 'at_risk', 'lost', 'new');
CREATE TYPE public.payment_status AS ENUM ('unpaid', 'partial', 'paid', 'overdue', 'refunded');
CREATE TYPE public.role_type AS ENUM ('owner', 'manager', 'agent', 'accountant');

-- Step 4: Create tables
-- (Copy the complete schema from schema_majay_supabase.sql)

-- ============================================================================
-- 1. CORE TABLES
-- ============================================================================

CREATE TABLE public.plans (
  id BIGSERIAL PRIMARY KEY,
  name subscription_plan NOT NULL UNIQUE,
  annual_price BIGINT NOT NULL,
  max_products INT NOT NULL,
  max_stores INT NOT NULL DEFAULT 1,
  max_photos_per_product INT NOT NULL DEFAULT 3,
  max_team_members INT NOT NULL DEFAULT 1,
  features JSONB NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO public.plans (name, annual_price, max_products, max_stores, max_photos_per_product, max_team_members, features)
VALUES
  ('free', 0, 7, 1, 3, 1, '{"whatsapp": true, "crm": false, "trend_radar": false, "geo_analytics": false, "relance": false, "multi_store": false}'::jsonb),
  ('pro', 25000, -1, 1, 10, 1, '{"whatsapp": true, "crm": true, "trend_radar": false, "geo_analytics": false, "relance": true, "multi_store": false}'::jsonb),
  ('entreprise', 250000, -1, 5, 20, -1, '{"whatsapp": true, "crm": true, "trend_radar": true, "geo_analytics": true, "relance": true, "multi_store": true}'::jsonb);

CREATE TABLE public.users (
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

CREATE TABLE public.stores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  logo_url VARCHAR(500),
  cover_url VARCHAR(500),
  whatsapp_number VARCHAR(20),
  telegram_username VARCHAR(255),
  city VARCHAR(100),
  region VARCHAR(100),
  country VARCHAR(100) DEFAULT 'Senegal',
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  subscription_plan subscription_plan NOT NULL DEFAULT 'free',
  subscription_starts_at TIMESTAMP WITH TIME ZONE,
  subscription_expires_at TIMESTAMP WITH TIME ZONE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  total_orders INT NOT NULL DEFAULT 0,
  total_revenue BIGINT NOT NULL DEFAULT 0,
  currency VARCHAR(3) NOT NULL DEFAULT 'XOF',
  theme_color VARCHAR(7) DEFAULT '#000000',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT subscription_plan_fk FOREIGN KEY (subscription_plan) REFERENCES public.plans(name)
);

CREATE INDEX idx_stores_owner_id ON public.stores(owner_id);
CREATE INDEX idx_stores_slug ON public.stores(slug);
CREATE INDEX idx_stores_city ON public.stores(city);

CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price BIGINT NOT NULL,
  compare_price BIGINT,
  currency VARCHAR(3) NOT NULL DEFAULT 'XOF',
  images TEXT[],
  category VARCHAR(100),
  stock INT NOT NULL DEFAULT 99,
  is_active BOOLEAN NOT NULL DEFAULT true,
  views_count INT NOT NULL DEFAULT 0,
  cart_adds_count INT NOT NULL DEFAULT 0,
  orders_count INT NOT NULL DEFAULT 0,
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_products_store_id ON public.products(store_id);
CREATE INDEX idx_products_category ON public.products(category);
CREATE INDEX idx_products_tags ON public.products USING GIN(tags);
CREATE INDEX idx_products_search ON public.products USING GIN(to_tsvector('french', name || ' ' || COALESCE(description, '')));

CREATE TABLE public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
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
  total_spent BIGINT NOT NULL DEFAULT 0,
  last_order_date TIMESTAMP WITH TIME ZONE,
  customer_segment customer_segment NOT NULL DEFAULT 'new',
  favorite_category VARCHAR(100),
  private_notes TEXT,
  tags TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_customers_store_id ON public.customers(store_id);
CREATE INDEX idx_customers_phone ON public.customers(phone);
CREATE INDEX idx_customers_city ON public.customers(city);
CREATE INDEX idx_customers_segment ON public.customers(customer_segment);

CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  order_number VARCHAR(50) NOT NULL UNIQUE,
  customer_name VARCHAR(255) NOT NULL,
  customer_phone VARCHAR(20) NOT NULL,
  customer_address TEXT,
  customer_city VARCHAR(100),
  items JSONB NOT NULL,
  subtotal BIGINT NOT NULL,
  delivery_fee BIGINT NOT NULL DEFAULT 0,
  total BIGINT NOT NULL,
  discount_amount BIGINT NOT NULL DEFAULT 0,
  currency VARCHAR(3) NOT NULL DEFAULT 'XOF',
  status order_status NOT NULL DEFAULT 'pending',
  source sales_channel NOT NULL,
  notes TEXT,
  delivered_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_orders_store_id ON public.orders(store_id);
CREATE INDEX idx_orders_customer_id ON public.orders(customer_id);
CREATE INDEX idx_orders_customer_phone ON public.orders(customer_phone);
CREATE INDEX idx_orders_status ON public.orders(status);
CREATE INDEX idx_orders_created_at ON public.orders(created_at);
CREATE INDEX idx_orders_store_status ON public.orders(store_id, status);

-- ============================================================================
-- 2. ANALYTICS TABLES
-- ============================================================================

CREATE TABLE public.click_events (
  id BIGSERIAL PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  customer_city VARCHAR(100),
  customer_region VARCHAR(100),
  event_type VARCHAR(50),
  session_id VARCHAR(255),
  ip_hash VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_click_events_product_id ON public.click_events(product_id);
CREATE INDEX idx_click_events_store_id ON public.click_events(store_id);
CREATE INDEX idx_click_events_created_at ON public.click_events(created_at);
CREATE INDEX idx_click_events_created_brin ON public.click_events USING BRIN(created_at);

CREATE TABLE public.trend_data (
  id BIGSERIAL PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  product_name VARCHAR(255) NOT NULL,
  category VARCHAR(100),
  click_count INT NOT NULL DEFAULT 0,
  cart_add_count INT NOT NULL DEFAULT 0,
  order_count INT NOT NULL DEFAULT 0,
  top_city VARCHAR(100),
  price BIGINT,
  rank_in_category INT,
  rank_globally INT,
  trend_direction VARCHAR(20),
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_trend_data_snapshot_date ON public.trend_data(snapshot_date);
CREATE INDEX idx_trend_data_category ON public.trend_data(category);
CREATE INDEX idx_trend_data_rank ON public.trend_data(rank_globally);

CREATE TABLE public.product_analytics (
  id BIGSERIAL PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  views INT NOT NULL DEFAULT 0,
  cart_adds INT NOT NULL DEFAULT 0,
  purchases INT NOT NULL DEFAULT 0,
  revenue BIGINT NOT NULL DEFAULT 0,
  avg_session_duration INT,
  conversion_rate DECIMAL(5, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(store_id, product_id, date)
);

CREATE INDEX idx_product_analytics_store_id ON public.product_analytics(store_id);
CREATE INDEX idx_product_analytics_product_id ON public.product_analytics(product_id);
CREATE INDEX idx_product_analytics_date ON public.product_analytics(date);

-- ============================================================================
-- 3. GEO-ANALYTICS TABLES
-- ============================================================================

CREATE TABLE public.customer_locations (
  id BIGSERIAL PRIMARY KEY,
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE CASCADE,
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

CREATE INDEX idx_customer_locations_customer_id ON public.customer_locations(customer_id);
CREATE INDEX idx_customer_locations_city ON public.customer_locations(city);

CREATE TABLE public.regional_stats (
  id BIGSERIAL PRIMARY KEY,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  city VARCHAR(100) NOT NULL,
  region VARCHAR(100),
  active_customers INT NOT NULL DEFAULT 0,
  total_orders INT NOT NULL DEFAULT 0,
  total_revenue BIGINT NOT NULL DEFAULT 0,
  avg_order_value BIGINT NOT NULL DEFAULT 0,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(store_id, city, date)
);

CREATE INDEX idx_regional_stats_store_id ON public.regional_stats(store_id);
CREATE INDEX idx_regional_stats_city ON public.regional_stats(city);

CREATE TABLE public.location_analytics (
  id BIGSERIAL PRIMARY KEY,
  city VARCHAR(100) NOT NULL,
  region VARCHAR(100),
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  vendor_count INT NOT NULL DEFAULT 0,
  buyer_count INT NOT NULL DEFAULT 0,
  total_transactions INT NOT NULL DEFAULT 0,
  total_gmv BIGINT NOT NULL DEFAULT 0,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(city, date)
);

CREATE INDEX idx_location_analytics_city ON public.location_analytics(city);
CREATE INDEX idx_location_analytics_date ON public.location_analytics(date);

-- ============================================================================
-- 4. TEAM & BILLING TABLES
-- ============================================================================

CREATE TABLE public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  role role_type NOT NULL DEFAULT 'agent',
  habilitations JSONB,
  is_active BOOLEAN NOT NULL DEFAULT true,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  last_activity TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(store_id, user_id)
);

CREATE INDEX idx_team_members_store_id ON public.team_members(store_id);
CREATE INDEX idx_team_members_user_id ON public.team_members(user_id);

CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  plan_name subscription_plan NOT NULL REFERENCES public.plans(name),
  annual_price BIGINT NOT NULL,
  starts_at TIMESTAMP WITH TIME ZONE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  auto_renew BOOLEAN NOT NULL DEFAULT true,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_subscriptions_store_id ON public.subscriptions(store_id);
CREATE INDEX idx_subscriptions_expires_at ON public.subscriptions(expires_at);

CREATE TABLE public.invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  invoice_number VARCHAR(50) NOT NULL UNIQUE,
  amount BIGINT NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'XOF',
  payment_status payment_status NOT NULL DEFAULT 'unpaid',
  issued_at TIMESTAMP WITH TIME ZONE NOT NULL,
  due_at TIMESTAMP WITH TIME ZONE NOT NULL,
  paid_at TIMESTAMP WITH TIME ZONE,
  description TEXT,
  line_items JSONB,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_invoices_store_id ON public.invoices(store_id);
CREATE INDEX idx_invoices_payment_status ON public.invoices(payment_status);
CREATE INDEX idx_invoices_issued_at ON public.invoices(issued_at);

CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
  store_id UUID NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  amount BIGINT NOT NULL,
  currency VARCHAR(3) NOT NULL DEFAULT 'XOF',
  payment_method VARCHAR(50),
  reference VARCHAR(255),
  status payment_status NOT NULL DEFAULT 'unpaid',
  paid_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_payments_invoice_id ON public.payments(invoice_id);
CREATE INDEX idx_payments_store_id ON public.payments(store_id);
CREATE INDEX idx_payments_status ON public.payments(status);

-- ============================================================================
-- 5. AUDIT & LOGS
-- ============================================================================

CREATE TABLE public.audit_logs (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  store_id UUID REFERENCES public.stores(id) ON DELETE SET NULL,
  action VARCHAR(255) NOT NULL,
  entity_type VARCHAR(100),
  entity_id VARCHAR(255),
  old_values JSONB,
  new_values JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX idx_audit_logs_store_id ON public.audit_logs(store_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at);
CREATE INDEX idx_audit_logs_created_brin ON public.audit_logs USING BRIN(created_at);

-- ============================================================================
-- DONE - Schema is ready!
-- ============================================================================
