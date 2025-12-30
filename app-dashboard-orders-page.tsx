// ============================================================================
// ORDERS MANAGEMENT PAGE
// ============================================================================
// File: app/dashboard/orders/page.tsx
// Purpose: Manage orders, generate invoices, send confirmations
// ============================================================================

'use client';

import React, { useEffect, useState } from 'react';
import { Download, Send, Eye, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { generateInvoicePDF, sendWhatsAppMessage } from '@/services/integration-service';

interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  items: { productName: string; quantity: number; price: number }[];
  subtotal: number;
  tax: number;
  shippingCost: number;
  total: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered';
  paymentMethod: string;
  createdAt: string;
  invoiceUrl?: string;
}

const OrdersPage = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      // TODO: Fetch from Supabase
      const mockOrders: Order[] = [
        {
          id: 'ORD-001',
          customerId: 'cust-1',
          customerName: 'John Doe',
          customerPhone: '+221771234567',
          items: [
            { productName: 'Phone Case', quantity: 2, price: 25000 },
          ],
          subtotal: 50000,
          tax: 5000,
          shippingCost: 3000,
          total: 58000,
          status: 'paid',
          paymentMethod: 'Wave',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'ORD-002',
          customerId: 'cust-2',
          customerName: 'Jane Smith',
          customerPhone: '+221771234568',
          items: [
            { productName: 'Laptop Stand', quantity: 1, price: 45000 },
          ],
          subtotal: 45000,
          tax: 4500,
          shippingCost: 2500,
          total: 52000,
          status: 'pending',
          paymentMethod: 'Pending',
          createdAt: new Date().toISOString(),
        },
      ];
      setOrders(mockOrders);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter(
    (order) => filterStatus === 'all' || order.status === filterStatus
  );

  const handleGenerateInvoice = async (order: Order) => {
    try {
      const result = await generateInvoicePDF({
        orderId: order.id,
        storeId: 'store-1', // TODO: Get from auth context
        customerName: order.customerName,
        customerPhone: order.customerPhone,
        items: order.items,
        subtotal: order.subtotal,
        tax: order.tax,
        shippingCost: order.shippingCost,
        total: order.total,
        date: order.createdAt,
      });

      if (result.success && result.url) {
        setOrders(
          orders.map((o) =>
            o.id === order.id ? { ...o, invoiceUrl: result.url } : o
          )
        );
        alert('Invoice generated successfully!');
      }
    } catch (error) {
      console.error('Error generating invoice:', error);
      alert('Failed to generate invoice');
    }
  };

  const handleSendWhatsApp = async (order: Order) => {
    try {
      const invoiceUrl = order.invoiceUrl || 'https://example.com/invoice';
      const message = `📦 Order Confirmation\nOrder #${order.id}\nTotal: ${order.total.toLocaleString()} CFA\n\nInvoice: ${invoiceUrl}`;

      const success = await sendWhatsAppMessage(
        order.customerPhone,
        message,
        'ORDER_CONFIRMATION'
      );

      if (success) {
        alert('WhatsApp message sent successfully!');
      } else {
        alert('Failed to send WhatsApp message');
      }
    } catch (error) {
      console.error('Error sending WhatsApp:', error);
      alert('Error sending message');
    }
  };

  const statusIcons = {
    pending: <Clock className="w-5 h-5 text-yellow-600" />,
    paid: <CheckCircle className="w-5 h-5 text-green-600" />,
    shipped: <AlertCircle className="w-5 h-5 text-blue-600" />,
    delivered: <CheckCircle className="w-5 h-5 text-green-600" />,
  };

  const statusLabels = {
    pending: { label: 'Pending', bg: 'bg-yellow-100', text: 'text-yellow-800' },
    paid: { label: 'Paid', bg: 'bg-green-100', text: 'text-green-800' },
    shipped: { label: 'Shipped', bg: 'bg-blue-100', text: 'text-blue-800' },
    delivered: { label: 'Delivered', bg: 'bg-green-100', text: 'text-green-800' },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
          <p className="text-gray-600 mt-1">Manage customer orders and payments</p>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
            📊 Export
          </button>
          <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
            🔄 Refresh
          </button>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-4 flex-wrap">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Orders</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto"></div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-8 text-center text-gray-600">
            <p>No orders found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Order ID</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Customer</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Items</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Total</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Status</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Date</th>
                  <th className="text-left py-4 px-6 text-sm font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 font-medium text-gray-900">{order.id}</td>
                    <td className="py-4 px-6">
                      <div>
                        <p className="font-medium text-gray-900">{order.customerName}</p>
                        <p className="text-sm text-gray-600">{order.customerPhone}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700">
                      {order.items.length} item{order.items.length > 1 ? 's' : ''}
                    </td>
                    <td className="py-4 px-6 font-medium text-gray-900">
                      {order.total.toLocaleString()} CFA
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium w-fit ${
                          statusLabels[order.status].bg
                        } ${statusLabels[order.status].text}`}
                      >
                        {statusIcons[order.status]}
                        {statusLabels[order.status].label}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-700">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedOrder(order);
                            setShowDetails(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        <button
                          onClick={() => handleGenerateInvoice(order)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded transition-colors"
                          title="Generate Invoice"
                        >
                          <Download size={18} />
                        </button>
                        <button
                          onClick={() => handleSendWhatsApp(order)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded transition-colors"
                          title="Send WhatsApp"
                        >
                          <Send size={18} />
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

      {/* Order Details Modal */}
      {showDetails && selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setShowDetails(false)}
          onGenerateInvoice={handleGenerateInvoice}
          onSendWhatsApp={handleSendWhatsApp}
        />
      )}
    </div>
  );
};

// Order Details Modal Component
interface OrderDetailsModalProps {
  order: Order;
  onClose: () => void;
  onGenerateInvoice: (order: Order) => void;
  onSendWhatsApp: (order: Order) => void;
}

const OrderDetailsModal: React.FC<OrderDetailsModalProps> = ({
  order,
  onClose,
  onGenerateInvoice,
  onSendWhatsApp,
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Order {order.id}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl font-light"
          >
            ×
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Customer Info */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Customer Information</h3>
            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-medium text-gray-900">{order.customerName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Phone</p>
                <p className="font-medium text-gray-900">{order.customerPhone}</p>
              </div>
            </div>
          </div>

          {/* Items */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Order Items</h3>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-2 text-sm font-medium text-gray-700">Product</th>
                  <th className="text-left py-2 text-sm font-medium text-gray-700">Qty</th>
                  <th className="text-right py-2 text-sm font-medium text-gray-700">Price</th>
                </tr>
              </thead>
              <tbody>
                {order.items.map((item, idx) => (
                  <tr key={idx} className="border-b border-gray-100">
                    <td className="py-2 text-sm text-gray-900">{item.productName}</td>
                    <td className="py-2 text-sm text-gray-600">{item.quantity}</td>
                    <td className="py-2 text-sm text-right text-gray-900">
                      {(item.price * item.quantity).toLocaleString()} CFA
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="p-4 bg-gray-50 rounded-lg space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-medium text-gray-900">{order.subtotal.toLocaleString()} CFA</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Tax:</span>
              <span className="font-medium text-gray-900">{order.tax.toLocaleString()} CFA</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Shipping:</span>
              <span className="font-medium text-gray-900">
                {order.shippingCost.toLocaleString()} CFA
              </span>
            </div>
            <div className="flex justify-between text-lg border-t border-gray-200 pt-2">
              <span className="font-semibold text-gray-900">Total:</span>
              <span className="font-bold text-blue-600">{order.total.toLocaleString()} CFA</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4 border-t border-gray-200">
            <button
              onClick={() => onGenerateInvoice(order)}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download size={18} />
              Generate Invoice
            </button>
            <button
              onClick={() => onSendWhatsApp(order)}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Send size={18} />
              Send WhatsApp
            </button>
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrdersPage;
