'use client';

import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';
import { ArrowRight, CheckCircle, BarChart3, ShoppingCart, Users } from 'lucide-react';

export default function Home() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
          <p className="text-gray-600 mt-4">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-blue-600">Majay</h1>
          <div className="flex gap-4">
            {!isAuthenticated ? (
              <>
                <Link
                  href="/auth/login"
                  className="px-4 py-2 text-gray-700 hover:text-gray-900 font-medium"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
                >
                  Get Started
                </Link>
              </>
            ) : (
              <Link
                href="/dashboard"
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Dashboard
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-5xl font-bold text-gray-900 mb-4">
            Sell More, Manage Better
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Complete e-commerce platform for vendors in Africa. Manage products, orders, and customers all in one place.
          </p>
          {!isAuthenticated && (
            <Link
              href="/auth/signup"
              className="inline-flex items-center gap-2 px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold text-lg transition-colors"
            >
              Start Free Trial
              <ArrowRight size={20} />
            </Link>
          )}
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
          {/* Feature 1 */}
          <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg mb-4">
              <ShoppingCart size={24} className="text-blue-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Product Management</h3>
            <p className="text-gray-600">
              Manage unlimited products with images, descriptions, pricing, and inventory tracking.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mb-4">
              <BarChart3 size={24} className="text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Real-time Analytics</h3>
            <p className="text-gray-600">
              Track sales, revenue, customer behavior, and performance with interactive dashboards.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-200 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mb-4">
              <Users size={24} className="text-purple-600" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">Customer CRM</h3>
            <p className="text-gray-600">
              Manage customer relationships, send targeted campaigns, and build loyalty programs.
            </p>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="mt-20 bg-white p-12 rounded-lg shadow-xl">
          <h3 className="text-3xl font-bold text-gray-900 mb-8 text-center">Why Choose Majay?</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              'Multi-channel selling (Web, WhatsApp, Mobile App)',
              'Payment gateway integration (Wave, Orange Money, Bank)',
              'Automated invoice generation and delivery',
              'SMS & WhatsApp marketing campaigns',
              'Inventory management & low-stock alerts',
              'Secure payment processing & PCI compliance',
              'Real-time order notifications',
              'Mobile app for on-the-go management',
            ].map((benefit, i) => (
              <div key={i} className="flex gap-3">
                <CheckCircle size={20} className="text-green-600 flex-shrink-0 mt-1" />
                <span className="text-gray-700">{benefit}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Pricing Section */}
        <div className="mt-20">
          <h3 className="text-3xl font-bold text-gray-900 mb-8 text-center">Simple Pricing</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: 'Starter',
                price: 'Free',
                features: [
                  'Up to 50 products',
                  'Basic analytics',
                  'Email support',
                  'Manual invoice generation',
                ],
              },
              {
                name: 'Professional',
                price: '4,999 CFA/mo',
                features: [
                  'Unlimited products',
                  'Advanced analytics',
                  'Priority support',
                  'Automated invoices',
                  'Campaign management',
                  'Mobile app',
                ],
              },
              {
                name: 'Enterprise',
                price: 'Custom',
                features: [
                  'Everything in Professional',
                  'Dedicated account manager',
                  'Custom integrations',
                  'API access',
                  'Multi-store management',
                  'Trend Radar (Top 100 products)',
                ],
              },
            ].map((plan, i) => (
              <div
                key={i}
                className={`p-8 rounded-lg border ${
                  i === 1
                    ? 'border-blue-600 bg-blue-50 shadow-xl'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <h4 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h4>
                <p className="text-3xl font-bold text-gray-900 mb-6">{plan.price}</p>
                <ul className="space-y-2">
                  {plan.features.map((feature, j) => (
                    <li key={j} className="flex gap-2 text-gray-700">
                      <CheckCircle size={16} className="text-green-600 flex-shrink-0 mt-1" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 mt-20">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p>© 2025 Majay. All rights reserved.</p>
          <p className="mt-2 text-sm">
            Made for vendors in Africa with ❤️
          </p>
        </div>
      </footer>
    </div>
  );
}
