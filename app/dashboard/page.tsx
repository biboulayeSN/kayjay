'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { getStoreSettings, getAnalytics } from '@/lib/supabase';
import { TrendingUp, Package, ShoppingCart, Users } from 'lucide-react';

interface StatCard {
  icon: React.ReactNode;
  label: string;
  value: string;
  change?: string;
  color: string;
}

export default function DashboardPage() {
  const { user, session } = useAuth();
  const [storeId, setStoreId] = useState<string>('');
  const [stats, setStats] = useState<StatCard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);

  useEffect(() => {
    if (!user) return;

    const loadData = async () => {
      try {
        // Get store ID from user's stores
        // TODO: Fetch actual store ID from Supabase after user creates store
        const storeId = user.id; // Temporary: use user ID as fallback

        setStoreId(storeId);

        // Fetch analytics data
        const analyticsData = await getAnalytics(storeId, 30);

        // Calculate stats from analytics
        const totalRevenue = analyticsData.reduce(
          (sum: number, day: any) => sum + (day.revenue || 0),
          0
        );

        setStats([
          {
            icon: <TrendingUp className="w-6 h-6" />,
            label: 'Total Revenue',
            value: `${(totalRevenue / 1000).toFixed(1)}K CFA`,
            change: '+12%',
            color: 'blue',
          },
          {
            icon: <ShoppingCart className="w-6 h-6" />,
            label: 'Total Orders',
            value: analyticsData.length.toString(),
            change: '+5%',
            color: 'green',
          },
          {
            icon: <Package className="w-6 h-6" />,
            label: 'Products',
            value: '42',
            change: '+2',
            color: 'purple',
          },
          {
            icon: <Users className="w-6 h-6" />,
            label: 'Customers',
            value: '128',
            change: '+18',
            color: 'orange',
          },
        ]);

        // Set recent orders from analytics
        setRecentOrders(analyticsData.slice(0, 5));
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [user]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-32 mb-4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome back!</h1>
        <p className="text-gray-600 mt-1">Here's your store performance overview</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                {stat.change && (
                  <p className="text-green-600 text-sm font-medium mt-2">{stat.change} vs last month</p>
                )}
              </div>
              <div
                className={`p-3 rounded-lg ${
                  stat.color === 'blue'
                    ? 'bg-blue-100 text-blue-600'
                    : stat.color === 'green'
                      ? 'bg-green-100 text-green-600'
                      : stat.color === 'purple'
                        ? 'bg-purple-100 text-purple-600'
                        : 'bg-orange-100 text-orange-600'
                }`}
              >
                {stat.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Overview</h3>
          <div className="h-80 flex items-center justify-center bg-gray-50 rounded-lg">
            <p className="text-gray-500">
              📊 Chart visualization requires real data integration
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <a
              href="/dashboard/products/new"
              className="block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-center font-medium"
            >
              Add Product
            </a>
            <a
              href="/dashboard/customers"
              className="block px-4 py-2 bg-gray-100 text-gray-900 rounded-lg hover:bg-gray-200 transition-colors text-center font-medium"
            >
              View Customers
            </a>
            <a
              href="/dashboard/analytics"
              className="block px-4 py-2 bg-gray-100 text-gray-900 rounded-lg hover:bg-gray-200 transition-colors text-center font-medium"
            >
              View Analytics
            </a>
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h3>
        {recentOrders.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-700">Date</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-700">Orders</th>
                  <th className="text-left px-4 py-2 text-sm font-semibold text-gray-700">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order, i) => (
                  <tr key={i} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-2 text-sm text-gray-700">{order.date}</td>
                    <td className="px-4 py-2 text-sm text-gray-700">{order.orders}</td>
                    <td className="px-4 py-2 text-sm font-medium text-gray-900">
                      {(order.revenue || 0).toLocaleString()} CFA
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500 text-center py-8">No orders yet</p>
        )}
      </div>
    </div>
  );
}
