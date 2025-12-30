// ============================================================================
// DATABASE TYPES
// ============================================================================
// lib/database.types.ts
// Auto-generated Supabase types (update with: npx supabase gen types typescript)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          phone: string | null;
          first_name: string;
          last_name: string;
          avatar_url: string | null;
          role: 'vendor' | 'customer' | 'admin';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          phone?: string | null;
          first_name: string;
          last_name: string;
          avatar_url?: string | null;
          role?: 'vendor' | 'customer' | 'admin';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          phone?: string | null;
          first_name?: string;
          last_name?: string;
          avatar_url?: string | null;
          role?: 'vendor' | 'customer' | 'admin';
          created_at?: string;
          updated_at?: string;
        };
      };
      stores: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          description: string | null;
          logo_url: string | null;
          email: string;
          phone: string;
          address: string | null;
          city: string | null;
          country: string | null;
          website: string | null;
          slug: string;
          status: 'active' | 'inactive' | 'suspended';
          subscription_plan: 'free' | 'starter' | 'professional' | 'enterprise';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          description?: string | null;
          logo_url?: string | null;
          email: string;
          phone: string;
          address?: string | null;
          city?: string | null;
          country?: string | null;
          website?: string | null;
          slug: string;
          status?: 'active' | 'inactive' | 'suspended';
          subscription_plan?: 'free' | 'starter' | 'professional' | 'enterprise';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          description?: string | null;
          logo_url?: string | null;
          email?: string;
          phone?: string;
          address?: string | null;
          city?: string | null;
          country?: string | null;
          website?: string | null;
          slug?: string;
          status?: 'active' | 'inactive' | 'suspended';
          subscription_plan?: 'free' | 'starter' | 'professional' | 'enterprise';
          created_at?: string;
          updated_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          store_id: string;
          name: string;
          description: string | null;
          price: number;
          cost: number | null;
          stock: number;
          sku: string | null;
          category: string;
          status: 'active' | 'inactive';
          image_urls: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          name: string;
          description?: string | null;
          price: number;
          cost?: number | null;
          stock: number;
          sku?: string | null;
          category: string;
          status?: 'active' | 'inactive';
          image_urls?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          name?: string;
          description?: string | null;
          price?: number;
          cost?: number | null;
          stock?: number;
          sku?: string | null;
          category?: string;
          status?: 'active' | 'inactive';
          image_urls?: string[];
          created_at?: string;
          updated_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          store_id: string;
          customer_id: string | null;
          customer_email: string;
          customer_phone: string;
          customer_name: string;
          items_count: number;
          subtotal: number;
          tax: number;
          shipping: number;
          total: number;
          status: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
          payment_method: string;
          payment_status: 'pending' | 'completed' | 'failed';
          shipping_address: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          customer_id?: string | null;
          customer_email: string;
          customer_phone: string;
          customer_name: string;
          items_count: number;
          subtotal: number;
          tax: number;
          shipping: number;
          total: number;
          status?: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
          payment_method: string;
          payment_status?: 'pending' | 'completed' | 'failed';
          shipping_address?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          customer_id?: string | null;
          customer_email?: string;
          customer_phone?: string;
          customer_name?: string;
          items_count?: number;
          subtotal?: number;
          tax?: number;
          shipping?: number;
          total?: number;
          status?: 'pending' | 'paid' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
          payment_method?: string;
          payment_status?: 'pending' | 'completed' | 'failed';
          shipping_address?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      customers: {
        Row: {
          id: string;
          store_id: string;
          email: string;
          phone: string;
          first_name: string;
          last_name: string;
          total_spent: number;
          order_count: number;
          segment: 'vip' | 'regular' | 'at_risk' | 'new';
          rfm_score: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          store_id: string;
          email: string;
          phone: string;
          first_name: string;
          last_name: string;
          total_spent?: number;
          order_count?: number;
          segment?: 'vip' | 'regular' | 'at_risk' | 'new';
          rfm_score?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          store_id?: string;
          email?: string;
          phone?: string;
          first_name?: string;
          last_name?: string;
          total_spent?: number;
          order_count?: number;
          segment?: 'vip' | 'regular' | 'at_risk' | 'new';
          rfm_score?: number | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: {
      // Add materialized views from your schema
    };
    Functions: {
      // Add RLS functions from your schema
    };
    Enums: {
      // Add enums from your schema
    };
  };
};
