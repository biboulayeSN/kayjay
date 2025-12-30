import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase';

/**
 * GET /api/dashboard/customers
 * Fetch customers for store
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = createServerClient();
    const { searchParams } = new URL(request.url);

    const storeId = searchParams.get('storeId');
    const segment = searchParams.get('segment');

    if (!storeId) {
      return NextResponse.json(
        { error: 'Store ID is required' },
        { status: 400 }
      );
    }

    let query = supabase
      .from('customers')
      .select('*')
      .eq('store_id', storeId);

    if (segment) {
      query = query.eq('segment', segment);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch customers' },
        { status: 500 }
      );
    }

    // Calculate segment statistics
    const segments = {
      vip: data?.filter((c) => c.segment === 'vip').length || 0,
      regular: data?.filter((c) => c.segment === 'regular').length || 0,
      at_risk: data?.filter((c) => c.segment === 'at_risk').length || 0,
      new: data?.filter((c) => c.segment === 'new').length || 0,
    };

    return NextResponse.json({
      customers: data || [],
      segments,
      total: data?.length || 0,
    });
  } catch (error) {
    console.error('Customers API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/dashboard/customers/campaign
 * Send campaign to selected customers
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const { storeId, customerIds, message, type } = body;

    if (!storeId || !customerIds || !message || !type) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // TODO: Integrate with messaging service (Twilio, SendGrid, etc.)
    // This is a placeholder for actual campaign sending

    return NextResponse.json({
      success: true,
      message: `Campaign sent to ${customerIds.length} customers via ${type}`,
      campaignId: `camp_${Date.now()}`,
    });
  } catch (error) {
    console.error('Campaign error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
