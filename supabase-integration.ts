// ============================================================================
// INTEGRATION GUIDE - TypeScript/Next.js + Supabase
// ============================================================================
// File: lib/supabase-types.ts & lib/supabase-queries.ts
// ============================================================================

// ============================================================================
// 1. TYPES TYPESCRIPT
// ============================================================================

// lib/supabase-types.ts

export type SubscriptionPlan = 'free' | 'pro' | 'entreprise';
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
export type SalesChannel = 'whatsapp' | 'telegram' | 'direct';
export type CustomerSegment = 'champion' | 'loyal' | 'potential' | 'at_risk' | 'lost' | 'new';
export type PaymentStatus = 'unpaid' | 'partial' | 'paid' | 'overdue' | 'refunded';
export type RoleType = 'owner' | 'manager' | 'agent' | 'accountant';

export interface Plan {
  id: number;
  name: SubscriptionPlan;
  annual_price: number;
  max_products: number;
  max_stores: number;
  max_photos_per_product: number;
  max_team_members: number;
  features: Record<string, boolean>;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  phone: string;
  email?: string;
  password_hash?: string;
  full_name?: string;
  role_type: RoleType;
  is_super_admin: boolean;
  is_active: boolean;
  last_login?: string;
  created_at: string;
  updated_at: string;
}

export interface Store {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description?: string;
  logo_url?: string;
  cover_url?: string;
  whatsapp_number?: string;
  telegram_username?: string;
  city?: string;
  region?: string;
  country: string;
  latitude?: number;
  longitude?: number;
  subscription_plan: SubscriptionPlan;
  subscription_starts_at?: string;
  subscription_expires_at?: string;
  is_active: boolean;
  total_orders: number;
  total_revenue: number;
  currency: string;
  theme_color?: string;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  store_id: string;
  name: string;
  description?: string;
  price: number;
  compare_price?: number;
  currency: string;
  images?: string[];
  category?: string;
  stock: number;
  is_active: boolean;
  views_count: number;
  cart_adds_count: number;
  orders_count: number;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface Customer {
  id: string;
  store_id: string;
  first_name: string;
  last_name?: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  region?: string;
  latitude?: number;
  longitude?: number;
  total_orders: number;
  total_spent: number;
  last_order_date?: string;
  customer_segment: CustomerSegment;
  favorite_category?: string;
  private_notes?: string;
  tags?: string[];
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  product_id: string;
  product_name: string;
  product_image?: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export interface Order {
  id: string;
  store_id: string;
  customer_id?: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_address?: string;
  customer_city?: string;
  items: OrderItem[];
  subtotal: number;
  delivery_fee: number;
  total: number;
  discount_amount: number;
  currency: string;
  status: OrderStatus;
  source: SalesChannel;
  notes?: string;
  delivered_at?: string;
  created_at: string;
  updated_at: string;
}

export interface ProductAnalytics {
  id: number;
  store_id: string;
  product_id: string;
  date: string;
  views: number;
  cart_adds: number;
  purchases: number;
  revenue: number;
  avg_session_duration?: number;
  conversion_rate?: number;
  created_at: string;
}

export interface TrendData {
  id: number;
  product_id: string;
  product_name: string;
  category?: string;
  click_count: number;
  cart_add_count: number;
  order_count: number;
  top_city?: string;
  price?: number;
  rank_in_category?: number;
  rank_globally?: number;
  trend_direction?: 'up' | 'down' | 'stable';
  snapshot_date: string;
  created_at: string;
}

export interface LocationAnalytics {
  id: number;
  city: string;
  region?: string;
  latitude?: number;
  longitude?: number;
  vendor_count: number;
  buyer_count: number;
  total_transactions: number;
  total_gmv: number;
  date: string;
  created_at: string;
}

export interface RegionalStats {
  id: number;
  store_id: string;
  city: string;
  region?: string;
  active_customers: number;
  total_orders: number;
  total_revenue: number;
  avg_order_value: number;
  date: string;
  created_at: string;
  updated_at: string;
}

export interface TeamMember {
  id: string;
  store_id: string;
  user_id: string;
  role: RoleType;
  habilitations?: Record<string, boolean>;
  is_active: boolean;
  joined_at: string;
  last_activity?: string;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  store_id: string;
  plan_name: SubscriptionPlan;
  annual_price: number;
  starts_at: string;
  expires_at: string;
  auto_renew: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Invoice {
  id: string;
  store_id: string;
  subscription_id?: string;
  invoice_number: string;
  amount: number;
  currency: string;
  payment_status: PaymentStatus;
  issued_at: string;
  due_at: string;
  paid_at?: string;
  description?: string;
  line_items?: Record<string, any>[];
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface StoreStats {
  total_products: number;
  total_customers: number;
  delivered_orders: number;
  total_gmv: number;
  avg_order_value: number;
  plan: SubscriptionPlan;
  expires_at?: string;
}

// ============================================================================
// 2. HOOKS & QUERIES
// ============================================================================

// lib/supabase-queries.ts

import { createClient } from '@supabase/supabase-js';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Store,
  Product,
  Customer,
  Order,
  OrderStatus,
  TrendData,
  LocationAnalytics,
  RegionalStats,
  StoreStats,
  TeamMember,
  Invoice,
} from './supabase-types';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// ============================================================================
// Queries
// ============================================================================

/**
 * Hook: Récupérer le store actuel du vendeur
 */
export function useStore() {
  return useQuery({
    queryKey: ['store'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stores')
        .select('*')
        .eq('is_active', true)
        .limit(1)
        .single();

      if (error) throw error;
      return data as Store;
    },
  });
}

/**
 * Hook: Récupérer tous les produits du store
 */
export function useProducts(storeId?: string) {
  return useQuery({
    queryKey: ['products', storeId],
    queryFn: async () => {
      let query = supabase.from('products').select('*');

      if (storeId) {
        query = query.eq('store_id', storeId);
      }

      const { data, error } = await query
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as Product[];
    },
    enabled: !!storeId,
  });
}

/**
 * Hook: Récupérer un produit par ID
 */
export function useProduct(productId?: string) {
  return useQuery({
    queryKey: ['product', productId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single();

      if (error) throw error;
      return data as Product;
    },
    enabled: !!productId,
  });
}

/**
 * Hook: Récupérer les clients du store
 */
export function useCustomers(storeId?: string) {
  return useQuery({
    queryKey: ['customers', storeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('store_id', storeId)
        .order('total_spent', { ascending: false });

      if (error) throw error;
      return (data || []) as Customer[];
    },
    enabled: !!storeId,
  });
}

/**
 * Hook: Récupérer les commandes du store
 */
export function useOrders(storeId?: string, limit = 50) {
  return useQuery({
    queryKey: ['orders', storeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('store_id', storeId)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;
      return (data || []) as Order[];
    },
    enabled: !!storeId,
  });
}

/**
 * Hook: Récupérer une commande par ID
 */
export function useOrder(orderId?: string) {
  return useQuery({
    queryKey: ['order', orderId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single();

      if (error) throw error;
      return data as Order;
    },
    enabled: !!orderId,
  });
}

/**
 * Hook: Récupérer les stats du store
 */
export function useStoreStats(storeId?: string) {
  return useQuery({
    queryKey: ['store-stats', storeId],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_store_stats', {
        p_store_id: storeId,
      });

      if (error) throw error;
      return (data?.[0] || {}) as StoreStats;
    },
    enabled: !!storeId,
  });
}

/**
 * Hook: Récupérer les produits tendance (Trend Radar - ENTREPRISE)
 */
export function useTrendingProducts() {
  return useQuery({
    queryKey: ['trending-products'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('trend_data')
        .select('*')
        .eq('snapshot_date', new Date().toISOString().split('T')[0])
        .order('rank_globally', { ascending: true })
        .limit(100);

      if (error) throw error;
      return (data || []) as TrendData[];
    },
  });
}

/**
 * Hook: Récupérer la heatmap des villes (Geo-Analytics - ENTREPRISE)
 */
export function useCityHeatmap() {
  return useQuery({
    queryKey: ['city-heatmap'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('location_analytics')
        .select('*')
        .eq('date', new Date().toISOString().split('T')[0])
        .order('total_gmv', { ascending: false });

      if (error) throw error;
      return (data || []) as LocationAnalytics[];
    },
  });
}

/**
 * Hook: Récupérer les stats régionales du store
 */
export function useRegionalStats(storeId?: string) {
  return useQuery({
    queryKey: ['regional-stats', storeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('regional_stats')
        .select('*')
        .eq('store_id', storeId)
        .eq('date', new Date().toISOString().split('T')[0])
        .order('total_revenue', { ascending: false });

      if (error) throw error;
      return (data || []) as RegionalStats[];
    },
    enabled: !!storeId,
  });
}

/**
 * Hook: Récupérer les membres de l'équipe
 */
export function useTeamMembers(storeId?: string) {
  return useQuery({
    queryKey: ['team-members', storeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('team_members')
        .select('*, users(*)')
        .eq('store_id', storeId)
        .order('joined_at', { ascending: false });

      if (error) throw error;
      return (data || []) as any[];
    },
    enabled: !!storeId,
  });
}

/**
 * Hook: Récupérer les factures du store
 */
export function useInvoices(storeId?: string) {
  return useQuery({
    queryKey: ['invoices', storeId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('invoices')
        .select('*')
        .eq('store_id', storeId)
        .order('issued_at', { ascending: false });

      if (error) throw error;
      return (data || []) as Invoice[];
    },
    enabled: !!storeId,
  });
}

// ============================================================================
// Mutations
// ============================================================================

/**
 * Hook: Créer un produit
 */
export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newProduct: Omit<Product, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('products')
        .insert(newProduct)
        .select()
        .single();

      if (error) throw error;
      return data as Product;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

/**
 * Hook: Mettre à jour un produit
 */
export function useUpdateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      updates,
    }: {
      id: string;
      updates: Partial<Product>;
    }) => {
      const { data, error } = await supabase
        .from('products')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as Product;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

/**
 * Hook: Supprimer un produit
 */
export function useDeleteProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (productId: string) => {
      const { error } = await supabase.from('products').delete().eq('id', productId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
}

/**
 * Hook: Créer une commande
 */
export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newOrder: Omit<Order, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('orders')
        .insert(newOrder)
        .select()
        .single();

      if (error) throw error;
      return data as Order;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}

/**
 * Hook: Mettre à jour le statut d'une commande
 */
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: OrderStatus }) => {
      const { data, error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId)
        .select()
        .single();

      if (error) throw error;
      return data as Order;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['store-stats'] });
    },
  });
}

/**
 * Hook: Enregistrer un clic produit (pour Trend Radar)
 */
export function useTrackProductClick() {
  return useMutation({
    mutationFn: async ({
      productId,
      storeId,
      eventType,
      sessionId,
      city,
    }: {
      productId: string;
      storeId: string;
      eventType: 'view' | 'cart_add' | 'purchase';
      sessionId: string;
      city?: string;
    }) => {
      const { error } = await supabase.from('click_events').insert({
        product_id: productId,
        store_id: storeId,
        event_type: eventType,
        session_id: sessionId,
        customer_city: city,
      });

      if (error) throw error;
    },
  });
}

/**
 * Hook: Créer ou mettre à jour un client
 */
export function useUpsertCustomer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (customer: Omit<Customer, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('customers')
        .upsert(customer, {
          onConflict: 'store_id,phone',
        })
        .select()
        .single();

      if (error) throw error;
      return data as Customer;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
    },
  });
}

// ============================================================================
// Subscription realtime
// ============================================================================

/**
 * Hook: Subscribe à la réaltime pour les commandes
 */
export function useOrdersRealtime(storeId?: string) {
  const queryClient = useQueryClient();

  React.useEffect(() => {
    if (!storeId) return;

    const channel = supabase
      .channel(`orders:${storeId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `store_id=eq.${storeId}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ['orders', storeId] });
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [storeId, queryClient]);
}

// ============================================================================
// Exports
// ============================================================================

export { supabase };

// ============================================================================
// 3. USAGE EXAMPLE (React Component)
// ============================================================================

/*
import { useStore, useProducts, useCreateProduct } from '@/lib/supabase-queries'
import { useState } from 'react'

export default function ProductsPage() {
  const { data: store } = useStore()
  const { data: products } = useProducts(store?.id)
  const createProduct = useCreateProduct()
  const [formData, setFormData] = useState({ name: '', price: 0, description: '' })

  const handleCreateProduct = async () => {
    await createProduct.mutateAsync({
      store_id: store!.id,
      name: formData.name,
      price: formData.price,
      description: formData.description,
      is_active: true,
      stock: 99,
      views_count: 0,
      cart_adds_count: 0,
      orders_count: 0,
    })
    setFormData({ name: '', price: 0, description: '' })
  }

  return (
    <div>
      <h1>{store?.name}</h1>
      <div>
        <input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Product name"
        />
        <input
          type="number"
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) })}
          placeholder="Price (CFA)"
        />
        <button onClick={handleCreateProduct}>Create Product</button>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {products?.map((product) => (
          <div key={product.id} className="border p-4">
            <h3>{product.name}</h3>
            <p>{product.price} CFA</p>
            <p>Views: {product.views_count}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
*/
