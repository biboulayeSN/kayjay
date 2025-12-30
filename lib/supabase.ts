// ============================================================================
// SUPABASE CLIENT CONFIGURATION
// ============================================================================
// lib/supabase.ts
// Initializes Supabase client for both server and client-side operations

import { createClient } from '@supabase/supabase-js';
import type { Database } from './database.types';

// ============================================================================
// CLIENT-SIDE SUPABASE CLIENT
// ============================================================================
// Used in React components and client-side code
export function createBrowserClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Missing Supabase environment variables. Check .env.local for NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY'
    );
  }

  return createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  });
}

// ============================================================================
// SERVER-SIDE SUPABASE CLIENT
// ============================================================================
// Used in API routes and server components with service role
export function createServerClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error(
      'Missing Supabase environment variables. Check .env.local for SUPABASE_SERVICE_ROLE_KEY'
    );
  }

  return createClient<Database>(supabaseUrl, supabaseServiceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

// ============================================================================
// SINGLETON BROWSER CLIENT
// ============================================================================
let browserClient: ReturnType<typeof createBrowserClient> | null = null;

export function getBrowserClient() {
  if (!browserClient) {
    browserClient = createBrowserClient();
  }
  return browserClient;
}

// ============================================================================
// QUERY HELPER FUNCTIONS
// ============================================================================

/**
 * Fetch user profile with error handling
 */
export async function getUserProfile(userId: string) {
  const supabase = createServerClient();

  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }

  return data;
}

/**
 * Fetch store settings for authenticated user
 */
export async function getStoreSettings(storeId: string) {
  const supabase = createServerClient();

  const { data, error } = await supabase
    .from('stores')
    .select('*')
    .eq('id', storeId)
    .single();

  if (error) {
    console.error('Error fetching store settings:', error);
    return null;
  }

  return data;
}

/**
 * Fetch products for a store with pagination
 */
export async function getProducts(
  storeId: string,
  page: number = 1,
  pageSize: number = 20
) {
  const supabase = createServerClient();
  const start = (page - 1) * pageSize;
  const end = start + pageSize - 1;

  const { data, error, count } = await supabase
    .from('products')
    .select('*', { count: 'exact' })
    .eq('store_id', storeId)
    .order('created_at', { ascending: false })
    .range(start, end);

  if (error) {
    console.error('Error fetching products:', error);
    return { data: [], count: 0 };
  }

  return { data, count: count || 0 };
}

/**
 * Fetch orders for a store with status filter
 */
export async function getOrders(
  storeId: string,
  status?: string,
  page: number = 1,
  pageSize: number = 20
) {
  const supabase = createServerClient();
  const start = (page - 1) * pageSize;
  const end = start + pageSize - 1;

  let query = supabase
    .from('orders')
    .select('*, order_items(*)', { count: 'exact' })
    .eq('store_id', storeId);

  if (status) {
    query = query.eq('status', status);
  }

  const { data, error, count } = await query
    .order('created_at', { ascending: false })
    .range(start, end);

  if (error) {
    console.error('Error fetching orders:', error);
    return { data: [], count: 0 };
  }

  return { data, count: count || 0 };
}

/**
 * Fetch customers for a store
 */
export async function getCustomers(storeId: string) {
  const supabase = createServerClient();

  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('store_id', storeId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching customers:', error);
    return [];
  }

  return data || [];
}

/**
 * Fetch analytics metrics for a store
 */
export async function getAnalytics(storeId: string, days: number = 7) {
  const supabase = createServerClient();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const { data, error } = await supabase
    .from('order_analytics')
    .select('*')
    .eq('store_id', storeId)
    .gte('date', startDate.toISOString())
    .order('date', { ascending: true });

  if (error) {
    console.error('Error fetching analytics:', error);
    return [];
  }

  return data || [];
}

// ============================================================================
// EXPORT TYPES
// ============================================================================
export type { Database };
