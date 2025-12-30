// ============================================================================
// FRONTEND INTEGRATION LAYER
// ============================================================================
// File: src/services/integrationService.ts
// Purpose: Unified interface for Cloudflare + Capacitor APIs
// Client-side utilities for image upload, invoice generation, push notifications
// ============================================================================

import { Photo } from '@capacitor/camera';
import { GeolocationPosition } from '@capacitor/geolocation';

// ============================================================================
// IMAGE UPLOAD SERVICE
// ============================================================================

export interface UploadOptions {
  onProgress?: (progress: number) => void;
  quality?: number;
  maxSize?: number; // in bytes
}

export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

/**
 * Upload product image to Cloudflare R2
 * Handles both web File API and Capacitor Camera plugin
 */
export async function uploadProductImage(
  file: File | Photo,
  productId: string,
  options: UploadOptions = {}
): Promise<UploadResult> {
  try {
    const maxSize = options.maxSize || 5 * 1024 * 1024; // 5MB default

    // Handle Capacitor Photo object
    let fileToUpload: File;

    if (file instanceof File) {
      fileToUpload = file;
    } else {
      // Convert Capacitor Photo to File
      if (!file.webPath) {
        return { success: false, error: 'Invalid photo source' };
      }

      const response = await fetch(file.webPath);
      const blob = await response.blob();
      fileToUpload = new File(
        [blob],
        file.path?.split('/').pop() || 'photo.jpg',
        { type: blob.type }
      );
    }

    // Validate file size
    if (fileToUpload.size > maxSize) {
      return {
        success: false,
        error: `Image too large (max ${Math.round(maxSize / 1024 / 1024)}MB)`
      };
    }

    // Create FormData
    const formData = new FormData();
    formData.append('file', fileToUpload);
    formData.append('productId', productId);

    // Upload to Cloudflare Worker
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      return { success: false, error: error.error || 'Upload failed' };
    }

    const result: UploadResult = await response.json();
    options.onProgress?.(100);
    return result;

  } catch (error) {
    return {
      success: false,
      error: error.message || 'Upload failed'
    };
  }
}

/**
 * Delete product image from R2
 */
export async function deleteProductImage(imageUrl: string): Promise<boolean> {
  try {
    // Extract file key from URL
    const fileKey = imageUrl.split('.com/').pop();
    if (!fileKey) return false;

    const response = await fetch(`/api/upload/${encodeURIComponent(fileKey)}`, {
      method: 'DELETE'
    });

    return response.ok;
  } catch (error) {
    console.error('Delete error:', error);
    return false;
  }
}

/**
 * Get product images list
 */
export async function getProductImages(productId: string): Promise<string[]> {
  try {
    const response = await fetch(`/api/images/${productId}`);
    if (!response.ok) return [];

    const data = await response.json();
    return data.images || [];
  } catch (error) {
    console.error('Get images error:', error);
    return [];
  }
}

// ============================================================================
// INVOICE SERVICE (Cloudflare Workers)
// ============================================================================

export interface InvoiceData {
  orderId: string;
  storeId: string;
  customerName: string;
  customerPhone: string;
  items: {
    productName: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }[];
  subtotal: number;
  tax: number;
  shippingCost: number;
  total: number;
  date: string;
  dueDate?: string;
}

/**
 * Generate PDF invoice via Cloudflare Worker
 */
export async function generateInvoicePDF(invoiceData: InvoiceData): Promise<UploadResult> {
  try {
    const response = await fetch('/api/invoice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invoiceData)
    });

    if (!response.ok) {
      const error = await response.json();
      return { success: false, error: error.error || 'Invoice generation failed' };
    }

    const result = await response.json();
    return result;
  } catch (error) {
    return {
      success: false,
      error: error.message || 'Invoice generation failed'
    };
  }
}

/**
 * Download generated invoice
 */
export async function downloadInvoice(invoiceId: string): Promise<Blob | null> {
  try {
    const response = await fetch(`/api/invoice/${invoiceId}`);
    if (!response.ok) return null;

    return await response.blob();
  } catch (error) {
    console.error('Download error:', error);
    return null;
  }
}

// ============================================================================
// NOTIFICATION SERVICE (Push Notifications + WhatsApp)
// ============================================================================

export interface NotificationData {
  title: string;
  message: string;
  data?: Record<string, any>;
}

/**
 * Send WhatsApp message via Cloudflare Worker
 */
export async function sendWhatsAppMessage(
  phoneNumber: string,
  message: string,
  templateType?: 'ORDER_CONFIRMATION' | 'SHIPPING' | 'DELIVERY'
): Promise<boolean> {
  try {
    const response = await fetch('/api/webhook/message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phoneNumber,
        message,
        templateType
      })
    });

    return response.ok;
  } catch (error) {
    console.error('WhatsApp error:', error);
    return false;
  }
}

/**
 * Request push notification permission (Capacitor)
 * Returns FCM token for backend registration
 */
export async function requestPushNotificationPermission(): Promise<string | null> {
  try {
    // This is handled by Capacitor hook
    // Just return stored token from localStorage if available
    return localStorage.getItem('fcm_token');
  } catch (error) {
    console.error('Push notification permission error:', error);
    return null;
  }
}

// ============================================================================
// GEOLOCATION SERVICE (Geo-Analytics)
// ============================================================================

export interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

/**
 * Collect location data for Geo-Analytics
 * Called when user browsing products (opt-in)
 */
export async function trackUserLocation(userId: string, storeId: string): Promise<boolean> {
  try {
    // Get user's current location via Capacitor
    // This should be called from a component using useGeolocation hook

    // Send to analytics endpoint
    const response = await fetch('/api/analytics/location', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId,
        storeId,
        timestamp: Date.now()
      })
    });

    return response.ok;
  } catch (error) {
    console.error('Location tracking error:', error);
    return false;
  }
}

// ============================================================================
// PAYMENT SERVICE (Invoice + Payment Status)
// ============================================================================

export interface PaymentData {
  orderId: string;
  amount: number;
  currency: string;
  method: 'WAVE' | 'ORANGE_MONEY' | 'BANK_TRANSFER';
  customerPhone: string;
}

/**
 * Initiate payment and generate invoice
 */
export async function initiatePayment(paymentData: PaymentData): Promise<UploadResult> {
  try {
    const response = await fetch('/api/webhook/payment', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(paymentData)
    });

    if (!response.ok) {
      const error = await response.json();
      return { success: false, error: error.error || 'Payment initiation failed' };
    }

    const result = await response.json();
    return result;
  } catch (error) {
    return {
      success: false,
      error: error.message || 'Payment initiation failed'
    };
  }
}

/**
 * Check payment status (polling)
 */
export async function checkPaymentStatus(paymentId: string): Promise<string> {
  try {
    const response = await fetch(`/api/webhook/payment/${paymentId}`);
    if (!response.ok) return 'PENDING';

    const data = await response.json();
    return data.status || 'PENDING';
  } catch (error) {
    return 'PENDING';
  }
}

// ============================================================================
// OFFLINE DATA SYNC SERVICE
// ============================================================================

export interface SyncData {
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  entity: string;
  data: any;
  timestamp: number;
}

/**
 * Queue offline actions for sync when online
 */
export async function queueOfflineAction(syncData: SyncData): Promise<void> {
  try {
    const queue = JSON.parse(localStorage.getItem('offline_queue') || '[]');
    queue.push(syncData);
    localStorage.setItem('offline_queue', JSON.stringify(queue));
  } catch (error) {
    console.error('Offline queue error:', error);
  }
}

/**
 * Sync offline queue with backend
 */
export async function syncOfflineQueue(): Promise<boolean> {
  try {
    const queue = JSON.parse(localStorage.getItem('offline_queue') || '[]');

    if (queue.length === 0) return true;

    const response = await fetch('/api/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ queue })
    });

    if (response.ok) {
      localStorage.removeItem('offline_queue');
      return true;
    }

    return false;
  } catch (error) {
    console.error('Sync error:', error);
    return false;
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Detect if running on mobile (Capacitor)
 */
export function isMobilePlatform(): boolean {
  return typeof window !== 'undefined' &&
         (window['capacitor'] !== undefined ||
          /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent));
}

/**
 * Detect online/offline status
 */
export function isOnline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine;
}

/**
 * Monitor online/offline changes
 */
export function onlineOfflineListener(
  onOnline: () => void,
  onOffline: () => void
): () => void {
  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);

  return () => {
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
  };
}
