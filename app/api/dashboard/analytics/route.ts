import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

/**
 * GET /api/dashboard/analytics
 * Fetch analytics data for store
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createServerClient();
    const { searchParams } = new URL(request.url);

    const storeId = searchParams.get('storeId');
    const days = parseInt(searchParams.get('days') || '7');

    if (!storeId) {
      return NextResponse.json(
        { error: 'Store ID is required' },
        { status: 400 }
      );
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Fetch orders for the period
    const { data: orders, error: ordersError } = await supabase
      .from('orders')
      .select('*')
      .eq('store_id', storeId)
      .gte('created_at', startDate.toISOString());

    if (ordersError) {
      return NextResponse.json(
        { error: 'Failed to fetch analytics' },
        { status: 500 }
      );
    }

    // Fetch customers
    const { data: customers } = await supabase
      .from('customers')
      .select('*')
      .eq('store_id', storeId);

    // Calculate metrics
    const totalRevenue = orders?.reduce((sum, order) => sum + order.total, 0) || 0;
    const totalOrders = orders?.length || 0;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const repeatCustomers = customers?.filter((c) => c.order_count > 1).length || 0;
    const repeatRate = customers && customers.length > 0 ? (repeatCustomers / customers.length) * 100 : 0;

    // Group by date for chart
    const chartData = Array.from({ length: days }, (_, i) => {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];

      const dayOrders = orders?.filter((o) =>
        o.created_at.startsWith(dateStr)
      ) || [];

      return {
        date: dateStr,
        orders: dayOrders.length,
        revenue: dayOrders.reduce((sum, o) => sum + o.total, 0),
      };
    });

    return NextResponse.json({
      metrics: {
        totalRevenue,
        totalOrders,
        avgOrderValue,
        repeatRate: Math.round(repeatRate),
        totalCustomers: customers?.length || 0,
      },
      chartData,
      orders: orders || [],
    });
  } catch (error) {
    console.error('Analytics API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
