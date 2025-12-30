// ============================================================================
// ANALYTICS DASHBOARD PAGE
// ============================================================================
// File: app/dashboard/analytics/page.tsx
// Purpose: Display sales charts and KPIs
// ============================================================================

'use client';

import React, { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, Users, ShoppingCart, Eye } from 'lucide-react';

interface SalesData {
  date: string;
  sales: number;
  orders: number;
  revenue: number;
}

interface AnalyticsData {
  salesByDate: SalesData[];
  productSales: { name: string; sales: number }[];
  trafficSource: { source: string; visits: number }[];
  metrics: {
    avgOrderValue: number;
    conversionRate: number;
    customerAcquisitionCost: number;
    repeatCustomerRate: number;
  };
}

const AnalyticsPage = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7days');

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      // TODO: Fetch from Supabase with date filtering
      const mockData: AnalyticsData = {
        salesByDate: [
          { date: 'Jan 1', sales: 12, orders: 45, revenue: 450000 },
          { date: 'Jan 2', sales: 15, orders: 52, revenue: 520000 },
          { date: 'Jan 3', sales: 10, orders: 38, revenue: 380000 },
          { date: 'Jan 4', sales: 18, orders: 64, revenue: 640000 },
          { date: 'Jan 5', sales: 14, orders: 48, revenue: 480000 },
          { date: 'Jan 6', sales: 20, orders: 72, revenue: 720000 },
          { date: 'Jan 7', sales: 16, orders: 58, revenue: 580000 },
        ],
        productSales: [
          { name: 'Phone Case', sales: 145 },
          { name: 'Laptop Stand', sales: 98 },
          { name: 'USB Cable', sales: 87 },
          { name: 'Screen Protector', sales: 65 },
          { name: 'Other', sales: 45 },
        ],
        trafficSource: [
          { source: 'WhatsApp', visits: 450 },
          { source: 'Direct Link', visits: 320 },
          { source: 'Google', visits: 180 },
          { source: 'Facebook', visits: 95 },
          { source: 'Other', visits: 55 },
        ],
        metrics: {
          avgOrderValue: 52000,
          conversionRate: 3.2,
          customerAcquisitionCost: 5000,
          repeatCustomerRate: 28,
        },
      };

      setData(mockData);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600 mt-1">Track your store performance</p>
        </div>
        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="7days">Last 7 days</option>
          <option value="30days">Last 30 days</option>
          <option value="90days">Last 90 days</option>
          <option value="1year">Last year</option>
        </select>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          icon={<ShoppingCart className="w-6 h-6" />}
          label="Avg Order Value"
          value={`${(data?.metrics.avgOrderValue || 0).toLocaleString()} CFA`}
          change="+5%"
          color="blue"
        />
        <MetricCard
          icon={<TrendingUp className="w-6 h-6" />}
          label="Conversion Rate"
          value={`${data?.metrics.conversionRate || 0}%`}
          change="+0.5%"
          color="green"
        />
        <MetricCard
          icon={<Users className="w-6 h-6" />}
          label="Customer Acquisition"
          value={`${(data?.metrics.customerAcquisitionCost || 0).toLocaleString()} CFA`}
          change="-2%"
          color="purple"
        />
        <MetricCard
          icon={<Eye className="w-6 h-6" />}
          label="Repeat Customers"
          value={`${data?.metrics.repeatCustomerRate || 0}%`}
          change="+3%"
          color="orange"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Trend */}
        <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data?.salesByDate || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb' }}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#3b82f6"
                dot={{ fill: '#3b82f6' }}
                name="Revenue (CFA)"
              />
              <Line
                type="monotone"
                dataKey="orders"
                stroke="#10b981"
                dot={{ fill: '#10b981' }}
                name="Orders"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Traffic Sources */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Traffic Sources</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={data?.trafficSource || []}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ source, percent }) => `${source} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="visits"
              >
                {(data?.trafficSource || []).map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Products Chart */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Products</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data?.productSales || []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="name" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip
              contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb' }}
            />
            <Bar dataKey="sales" fill="#3b82f6" radius={[8, 8, 0, 0]} name="Sales" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Detailed Metrics Table */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Performance</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Orders</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Revenue</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Avg Order</th>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Growth</th>
              </tr>
            </thead>
            <tbody>
              {(data?.salesByDate || []).map((day, idx) => (
                <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 text-gray-900 font-medium">{day.date}</td>
                  <td className="py-3 px-4 text-gray-700">{day.orders}</td>
                  <td className="py-3 px-4 text-gray-900 font-medium">
                    {day.revenue.toLocaleString()} CFA
                  </td>
                  <td className="py-3 px-4 text-gray-700">
                    {(day.revenue / day.orders).toLocaleString()} CFA
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-green-600 font-medium">+5%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Metric Card Component
interface MetricCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  change: string;
  color: 'blue' | 'green' | 'purple' | 'orange';
}

const MetricCard: React.FC<MetricCardProps> = ({ icon, label, value, change, color }) => {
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
      <p className="text-green-600 text-sm mt-2">{change} from last period</p>
    </div>
  );
};

export default AnalyticsPage;
