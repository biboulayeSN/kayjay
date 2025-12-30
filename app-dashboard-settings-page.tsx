// ============================================================================
// STORE SETTINGS PAGE
// ============================================================================
// File: app/dashboard/settings/page.tsx
// Purpose: Configure store profile, payments, taxes, etc.
// ============================================================================

'use client';

import React, { useState } from 'react';
import { Save, Upload } from 'lucide-react';

interface StoreSettings {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeDescription: string;
  storeAddress: string;
  storeCity: string;
  storeCountry: string;
  storeLogo: string;
  storeWebsite: string;
  currency: string;
  taxRate: number;
  shippingFlatRate: number;
  freeShippingThreshold: number;
  waveApiKey: string;
  orangeMoneyApiKey: string;
  orangeMerchantId: string;
  bankAccount: string;
  bankName: string;
  accountHolderName: string;
}

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [saved, setSaved] = useState(false);
  const [settings, setSettings] = useState<StoreSettings>({
    storeName: 'My Store',
    storeEmail: 'store@example.com',
    storePhone: '+221771234567',
    storeDescription: 'Premium products and services',
    storeAddress: '123 Main Street',
    storeCity: 'Dakar',
    storeCountry: 'Senegal',
    storeLogo: '',
    storeWebsite: 'https://mystbore.com',
    currency: 'CFA',
    taxRate: 10,
    shippingFlatRate: 3000,
    freeShippingThreshold: 50000,
    waveApiKey: '',
    orangeMoneyApiKey: '',
    orangeMerchantId: '',
    bankAccount: '',
    bankName: '',
    accountHolderName: '',
  });

  const handleSave = () => {
    // TODO: Save to backend
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600 mt-1">Configure your store settings</p>
        </div>
        <button
          onClick={handleSave}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Save size={20} />
          Save Changes
        </button>
      </div>

      {/* Success Message */}
      {saved && (
        <div className="p-4 bg-green-100 border border-green-400 rounded-lg text-green-800">
          ✓ Settings saved successfully!
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 overflow-x-auto">
        {[
          { id: 'general', label: 'General' },
          { id: 'shipping', label: 'Shipping & Tax' },
          { id: 'payments', label: 'Payment Methods' },
          { id: 'social', label: 'Social Links' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 font-medium transition-colors border-b-2 ${
              activeTab === tab.id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* General Settings */}
      {activeTab === 'general' && (
        <div className="space-y-6 max-w-4xl">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Store Information</h3>

            {/* Logo */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Store Logo</label>
              <div className="flex gap-4">
                <div className="w-24 h-24 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
                  {settings.storeLogo ? (
                    <img
                      src={settings.storeLogo}
                      alt="Logo"
                      className="w-full h-full object-cover rounded"
                    />
                  ) : (
                    <Upload size={24} className="text-gray-400" />
                  )}
                </div>
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    className="block w-full text-sm border border-gray-300 rounded-lg p-2"
                  />
                  <p className="text-xs text-gray-600 mt-2">PNG or JPG, max 5MB</p>
                </div>
              </div>
            </div>

            {/* Store Name & Email */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store Name</label>
                <input
                  type="text"
                  value={settings.storeName}
                  onChange={(e) =>
                    setSettings({ ...settings, storeName: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={settings.storeEmail}
                  onChange={(e) =>
                    setSettings({ ...settings, storeEmail: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Phone & Website */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                <input
                  type="tel"
                  value={settings.storePhone}
                  onChange={(e) =>
                    setSettings({ ...settings, storePhone: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Website</label>
                <input
                  type="url"
                  value={settings.storeWebsite}
                  onChange={(e) =>
                    setSettings({ ...settings, storeWebsite: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Description */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Store Description
              </label>
              <textarea
                value={settings.storeDescription}
                onChange={(e) =>
                  setSettings({ ...settings, storeDescription: e.target.value })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-24"
              ></textarea>
            </div>

            {/* Address */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                <input
                  type="text"
                  value={settings.storeAddress}
                  onChange={(e) =>
                    setSettings({ ...settings, storeAddress: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                <input
                  type="text"
                  value={settings.storeCity}
                  onChange={(e) =>
                    setSettings({ ...settings, storeCity: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shipping & Tax Settings */}
      {activeTab === 'shipping' && (
        <div className="space-y-6 max-w-4xl">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Shipping & Tax Configuration</h3>

            {/* Tax Rate */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">Tax Rate (%)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={settings.taxRate}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      taxRate: Number(e.target.value),
                    })
                  }
                  className="w-32 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-600">%</span>
              </div>
            </div>

            {/* Shipping Cost */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Flat Shipping Cost (CFA)
              </label>
              <input
                type="number"
                min="0"
                value={settings.shippingFlatRate}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    shippingFlatRate: Number(e.target.value),
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Free Shipping Threshold */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Free Shipping Above (CFA)
              </label>
              <input
                type="number"
                min="0"
                value={settings.freeShippingThreshold}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    freeShippingThreshold: Number(e.target.value),
                  })
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>
      )}

      {/* Payment Settings */}
      {activeTab === 'payments' && (
        <div className="space-y-6 max-w-4xl">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Payment Methods</h3>

            {/* Wave Settings */}
            <div className="mb-6 p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3">Wave Payment</h4>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
                <input
                  type="password"
                  value={settings.waveApiKey}
                  onChange={(e) =>
                    setSettings({ ...settings, waveApiKey: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter Wave API key"
                />
              </div>
            </div>

            {/* Orange Money Settings */}
            <div className="mb-6 p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3">Orange Money</h4>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">API Key</label>
                <input
                  type="password"
                  value={settings.orangeMoneyApiKey}
                  onChange={(e) =>
                    setSettings({ ...settings, orangeMoneyApiKey: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter Orange Money API key"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Merchant ID
                </label>
                <input
                  type="text"
                  value={settings.orangeMerchantId}
                  onChange={(e) =>
                    setSettings({ ...settings, orangeMerchantId: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter Merchant ID"
                />
              </div>
            </div>

            {/* Bank Transfer Settings */}
            <div className="p-4 border border-gray-200 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-3">Bank Transfer</h4>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account Holder Name
                </label>
                <input
                  type="text"
                  value={settings.accountHolderName}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      accountHolderName: e.target.value,
                    })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="mb-3">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Bank Name
                </label>
                <input
                  type="text"
                  value={settings.bankName}
                  onChange={(e) =>
                    setSettings({ ...settings, bankName: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Account Number
                </label>
                <input
                  type="text"
                  value={settings.bankAccount}
                  onChange={(e) =>
                    setSettings({ ...settings, bankAccount: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Social Links */}
      {activeTab === 'social' && (
        <div className="space-y-6 max-w-4xl">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Social Media</h3>
            <p className="text-gray-600 text-sm mb-4">
              Add your social media links for customers to follow you
            </p>
            <div className="space-y-3">
              {['Facebook', 'Instagram', 'Twitter', 'TikTok'].map((platform) => (
                <div key={platform}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {platform}
                  </label>
                  <input
                    type="url"
                    placeholder={`https://${platform.toLowerCase()}.com/yourpage`}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
