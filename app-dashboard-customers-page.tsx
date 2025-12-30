// ============================================================================
// CUSTOMERS / CRM PAGE
// ============================================================================
// File: app/dashboard/customers/page.tsx
// Purpose: Manage customers, RFM segmentation, send campaigns
// ============================================================================

'use client';

import React, { useEffect, useState } from 'react';
import { Mail, MessageSquare, Eye, Trash2, Send } from 'lucide-react';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate: string;
  segment: 'VIP' | 'Regular' | 'At Risk' | 'New';
  rfmScore: number;
}

const CustomersPage = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterSegment, setFilterSegment] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCampaignModal, setShowCampaignModal] = useState(false);
  const [selectedCustomers, setSelectedCustomers] = useState<string[]>([]);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      // TODO: Fetch from Supabase with RFM calculations
      const mockCustomers: Customer[] = [
        {
          id: 'cust-1',
          name: 'John Doe',
          email: 'john@example.com',
          phone: '+221771234567',
          totalOrders: 12,
          totalSpent: 450000,
          lastOrderDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
          segment: 'VIP',
          rfmScore: 95,
        },
        {
          id: 'cust-2',
          name: 'Jane Smith',
          email: 'jane@example.com',
          phone: '+221771234568',
          totalOrders: 5,
          totalSpent: 180000,
          lastOrderDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
          segment: 'Regular',
          rfmScore: 65,
        },
        {
          id: 'cust-3',
          name: 'Bob Johnson',
          email: 'bob@example.com',
          phone: '+221771234569',
          totalOrders: 2,
          totalSpent: 85000,
          lastOrderDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
          segment: 'At Risk',
          rfmScore: 35,
        },
        {
          id: 'cust-4',
          name: 'Alice Brown',
          email: 'alice@example.com',
          phone: '+221771234570',
          totalOrders: 1,
          totalSpent: 45000,
          lastOrderDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
          segment: 'New',
          rfmScore: 50,
        },
      ];
      setCustomers(mockCustomers);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCustomers = customers.filter((customer) => {
    const matchesSegment = filterSegment === 'all' || customer.segment === filterSegment;
    const matchesSearch =
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm);
    return matchesSegment && matchesSearch;
  });

  const segmentStats = {
    VIP: customers.filter((c) => c.segment === 'VIP').length,
    Regular: customers.filter((c) => c.segment === 'Regular').length,
    'At Risk': customers.filter((c) => c.segment === 'At Risk').length,
    New: customers.filter((c) => c.segment === 'New').length,
  };

  const getSegmentColor = (segment: string) => {
    switch (segment) {
      case 'VIP':
        return 'bg-purple-100 text-purple-800';
      case 'Regular':
        return 'bg-blue-100 text-blue-800';
      case 'At Risk':
        return 'bg-red-100 text-red-800';
      case 'New':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-600 mt-1">Manage customers and send campaigns</p>
        </div>
        <button
          onClick={() => setShowCampaignModal(true)}
          disabled={selectedCustomers.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <Send size={20} />
          Send Campaign ({selectedCustomers.length})
        </button>
      </div>

      {/* Segment Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {(['VIP', 'Regular', 'At Risk', 'New'] as const).map((segment) => (
          <div key={segment} className="bg-white rounded-lg border border-gray-200 p-4">
            <p className="text-gray-600 text-sm font-medium">{segment}</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{segmentStats[segment]}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-4 flex-wrap">
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 min-w-64 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={filterSegment}
          onChange={(e) => setFilterSegment(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Segments</option>
          <option value="VIP">VIP</option>
          <option value="Regular">Regular</option>
          <option value="At Risk">At Risk</option>
          <option value="New">New</option>
        </select>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-8 text-center text-gray-600">
            <p>No customers found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-4 px-6">
                    <input
                      type="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedCustomers(filteredCustomers.map((c) => c.id));
                        } else {
                          setSelectedCustomers([]);
                        }
                      }}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                  </th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Name</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Contact</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Orders</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Total Spent</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Segment</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6">
                      <input
                        type="checkbox"
                        checked={selectedCustomers.includes(customer.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedCustomers([...selectedCustomers, customer.id]);
                          } else {
                            setSelectedCustomers(
                              selectedCustomers.filter((id) => id !== customer.id)
                            );
                          }
                        }}
                        className="w-4 h-4 rounded border-gray-300"
                      />
                    </td>
                    <td className="py-4 px-6">
                      <p className="font-medium text-gray-900">{customer.name}</p>
                    </td>
                    <td className="py-4 px-6">
                      <div className="text-sm">
                        <p className="text-gray-700">{customer.email}</p>
                        <p className="text-gray-600">{customer.phone}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700">{customer.totalOrders}</td>
                    <td className="py-4 px-6 text-sm font-medium text-gray-900">
                      {customer.totalSpent.toLocaleString()} CFA
                    </td>
                    <td className="py-4 px-6">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getSegmentColor(customer.segment)}`}>
                        {customer.segment}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors" title="View">
                          <Eye size={18} />
                        </button>
                        <button className="p-2 text-green-600 hover:bg-green-50 rounded transition-colors" title="Message">
                          <MessageSquare size={18} />
                        </button>
                        <button className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors" title="Delete">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Campaign Modal */}
      {showCampaignModal && (
        <CampaignModal
          selectedCount={selectedCustomers.length}
          onClose={() => setShowCampaignModal(false)}
          onSend={(message) => {
            alert(`Campaign sent to ${selectedCustomers.length} customers: ${message}`);
            setShowCampaignModal(false);
            setSelectedCustomers([]);
          }}
        />
      )}
    </div>
  );
};

// Campaign Modal Component
interface CampaignModalProps {
  selectedCount: number;
  onClose: () => void;
  onSend: (message: string) => void;
}

const CampaignModal: React.FC<CampaignModalProps> = ({ selectedCount, onClose, onSend }) => {
  const [message, setMessage] = useState('');
  const [campaignType, setCampaignType] = useState('whatsapp');

  const templates = {
    vip: '🎁 VIP Exclusive Offer\nGet 20% off on your next purchase!\nCode: VIP20',
    retention:
      '👋 We miss you!\nCome back and get 15% off\nCode: COMEBACK15',
    newproduct: '🆕 New Products Available\nCheck out our latest collection\nSpecial launch price inside!',
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Send Campaign</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-light"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSend(message);
          }}
          className="p-6 space-y-4"
        >
          {/* Recipients Info */}
          <div className="p-4 bg-blue-50 rounded-lg">
            <p className="text-sm text-blue-800">
              📨 This campaign will be sent to <strong>{selectedCount} customer{selectedCount > 1 ? 's' : ''}</strong>
            </p>
          </div>

          {/* Campaign Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Campaign Type</label>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'whatsapp', label: '💬 WhatsApp' },
                { value: 'email', label: '📧 Email' },
                { value: 'sms', label: '📱 SMS' },
                { value: 'push', label: '🔔 Push Notification' },
              ].map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setCampaignType(type.value)}
                  className={`p-3 rounded-lg border-2 transition-colors ${
                    campaignType === type.value
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Enter your campaign message..."
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-32"
              required
            ></textarea>
            <p className="text-xs text-gray-600 mt-1">
              {message.length} / 160 characters
            </p>
          </div>

          {/* Templates */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Or use a template:</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.entries(templates).map(([key, value]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMessage(value)}
                  className="p-2 text-left text-xs border border-gray-300 rounded hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <span className="font-medium capitalize">{key}</span>
                  <p className="text-gray-600 mt-1 line-clamp-2">{value}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
            >
              <Send size={18} />
              Send to {selectedCount}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomersPage;
