// ============================================================================
// DASHBOARD HOME PAGE
// ============================================================================
// File: app/dashboard/page.tsx
// Purpose: Dashboard overview with key metrics
// ============================================================================

'use client';

import React, { useEffect, useState } from 'react';
import { TrendingUp, Users, ShoppingCart, DollarSign } from 'lucide-react';

interface DashboardStats {
  totalSales: number;
  totalOrders: number;
  totalCustomers: number;
  conversionRate: number;
  recentOrders: any[];
  topProducts: any[];
}

const DashboardPage = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch dashboard stats from backend
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      // TODO: Replace with actual API call
      const mockStats: DashboardStats = {
        totalSales: 2450000, // CFA
        totalOrders: 145,
        totalCustomers: 89,
        conversionRate: 3.2,
        recentOrders: [
          { id: 'ORD-001', customer: 'John Doe', amount: 50000, status: 'Paid' },
          { id: 'ORD-002', customer: 'Jane Smith', amount: 75000, status: 'Pending' },
          { id: 'ORD-003', customer: 'Bob Johnson', amount: 120000, status: 'Shipped' },
        ],
        topProducts: [
          { id: 1, name: 'Product A', sales: 45, revenue: 900000 },
          { id: 2, name: 'Product B', sales: 32, revenue: 640000 },
          { id: 3, name: 'Product C', sales: 28, revenue: 560000 },
        ],
      };
      setStats(mockStats);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<DollarSign className="w-6 h-6" />}
          label="Total Sales"
          value={`${(stats?.totalSales || 0).toLocaleString()} CFA`}
          trend="+12%"
          color="blue"
        />
        <StatCard
          icon={<ShoppingCart className="w-6 h-6" />}
          label="Total Orders"
          value={stats?.totalOrders.toString() || '0'}
          trend="+8%"
          color="green"
        />
        <StatCard
          icon={<Users className="w-6 h-6" />}
          label="Total Customers"
          value={stats?.totalCustomers.toString() || '0'}
          trend="+5%"
          color="purple"
        />
        <StatCard
          icon={<TrendingUp className="w-6 h-6" />}
          label="Conversion Rate"
          value={`${stats?.conversionRate || 0}%`}
          trend="+2%"
          color="orange"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Overview</h3>
          <div className="h-64 bg-gray-50 rounded flex items-center justify-center text-gray-500">
            📊 Chart placeholder (integrate Recharts)
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Products</h3>
          <div className="space-y-3">
            {stats?.topProducts.map((product) => (
              <div key={product.id} className="flex items-between justify-between p-3 bg-gray-50 rounded">
                <div>
                  <p className="font-medium text-gray-900">{product.name}</p>
                  <p className="text-sm text-gray-600">{product.sales} sales</p>
                </div>
                <p className="font-semibold text-gray-900">{product.revenue.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Orders</h3>
          <a href="/dashboard/orders" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            View all →
          </a>
        </div>
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Order ID</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Customer</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Amount</th>
              <th className="text-left py-3 px-4 text-sm font-semibold text-gray-700">Status</th>
            </tr>
          </thead>
          <tbody>
            {stats?.recentOrders.map((order) => (
              <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                <td className="py-3 px-4 text-sm font-medium text-gray-900">{order.id}</td>
                <td className="py-3 px-4 text-sm text-gray-700">{order.customer}</td>
                <td className="py-3 px-4 text-sm font-medium text-gray-900">
                  {order.amount.toLocaleString()} CFA
                </td>
                <td className="py-3 px-4 text-sm">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      order.status === 'Paid'
                        ? 'bg-green-100 text-green-800'
                        : order.status === 'Pending'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}
                  >
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Stat Card Component
interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  trend: string;
  color: 'blue' | 'green' | 'purple' | 'orange';
}

const StatCard: React.FC<StatCardProps> = ({ icon, label, value, trend, color }) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${colorClasses[color]}`}>
        {icon}
      </div>
      <p className="text-gray-600 text-sm font-medium">{label}</p>
      <p className="text-2xl font-bold text-gray-900 mt-1">{value}</p>
      <p className="text-green-600 text-sm mt-2">{trend} from last month</p>
    </div>
  );
};

export default DashboardPage;
