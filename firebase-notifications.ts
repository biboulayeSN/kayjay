// ============================================================================
// FIREBASE PUSH NOTIFICATIONS SERVICE
// ============================================================================
// File: src/services/push-notifications.ts
// Purpose: Handle Firebase Cloud Messaging for vendor order alerts
// Supports both web and mobile (via Capacitor)
// ============================================================================

import { initializeApp, getApp } from 'firebase/app';
import {
  getMessaging,
  getToken,
  onMessage,
  Messaging
} from 'firebase/messaging';

export interface PushNotificationPayload {
  title: string;
  body: string;
  data?: {
    orderId?: string;
    storeId?: string;
    customerId?: string;
    action?: string;
    deepLink?: string;
  };
  badge?: string;
  icon?: string;
}

class PushNotificationService {
  private messaging: Messaging | null = null;
  private initialized = false;

  /**
   * Initialize Firebase and request notification permission
   */
  async initialize(firebaseConfig: any): Promise<boolean> {
    try {
      if (this.initialized) return true;

      // Initialize Firebase
      const app = getApp().catch(() => initializeApp(firebaseConfig));

      // Get Firebase Messaging instance
      this.messaging = getMessaging(app);

      // Request notification permission
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        console.warn('Notification permission denied');
        return false;
      }

      // Get FCM token
      const token = await this.getToken();
      if (token) {
        // Store token in localStorage for backend registration
        localStorage.setItem('fcm_token', token);
        
        // Optional: Send to backend for user association
        await this.registerTokenOnBackend(token);
      }

      // Listen for foreground messages
      this.setupForegroundListener();

      this.initialized = true;
      return true;
    } catch (error) {
      console.error('Push notification initialization failed:', error);
      return false;
    }
  }

  /**
   * Get FCM token
   */
  async getToken(): Promise<string | null> {
    try {
      if (!this.messaging) return null;

      const token = await getToken(this.messaging, {
        vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY
      });

      return token || null;
    } catch (error) {
      console.error('Failed to get FCM token:', error);
      return null;
    }
  }

  /**
   * Setup listener for foreground messages
   * Messages received when app is in focus
   */
  private setupForegroundListener(): void {
    if (!this.messaging) return;

    onMessage(this.messaging, (payload) => {
      console.log('Foreground message:', payload);

      // Show notification in browser
      if (payload.notification) {
        new Notification(payload.notification.title || 'Majay', {
          body: payload.notification.body,
          icon: payload.notification.icon || '/images/majay-icon.png',
          badge: payload.notification.badge || '/images/majay-badge.png',
          tag: 'majay-notification',
          requireInteraction: true
        });
      }

      // Dispatch custom event for app to handle
      window.dispatchEvent(
        new CustomEvent('fcm-message', { detail: payload })
      );
    });
  }

  /**
   * Register FCM token on backend
   * Associates token with user for targeted notifications
   */
  private async registerTokenOnBackend(token: string): Promise<void> {
    try {
      const response = await fetch('/api/notifications/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });

      if (!response.ok) {
        console.error('Failed to register token on backend');
      }
    } catch (error) {
      console.error('Token registration error:', error);
    }
  }

  /**
   * Send test notification (for development)
   */
  async sendTestNotification(): Promise<void> {
    try {
      const response = await fetch('/api/notifications/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        console.log('Test notification sent');
      }
    } catch (error) {
      console.error('Test notification error:', error);
    }
  }

  /**
   * Listen for notification click events
   */
  onNotificationClick(callback: (data: any) => void): () => void {
    const handleMessage = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail?.data?.click_action) {
        callback(customEvent.detail.data);
      }
    };

    window.addEventListener('fcm-message', handleMessage);

    return () => {
      window.removeEventListener('fcm-message', handleMessage);
    };
  }
}

export const pushNotificationService = new PushNotificationService();

// ============================================================================
// REACT HOOK FOR PUSH NOTIFICATIONS
// ============================================================================

import { useEffect, useState } from 'react';

export interface NotificationEvent {
  title: string;
  body: string;
  data?: any;
  timestamp: number;
}

/**
 * usePushNotifications - Initialize and manage push notifications
 */
export function usePushNotifications(userId?: string) {
  const [token, setToken] = useState<string | null>(null);
  const [lastNotification, setLastNotification] = useState<NotificationEvent | null>(null);
  const [isSupported, setIsSupported] = useState(true);

  // Initialize on mount
  useEffect(() => {
    const initNotifications = async () => {
      // Check if Notification API is supported
      if (!('Notification' in window)) {
        setIsSupported(false);
        return;
      }

      const firebaseConfig = {
        apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID
      };

      const initialized = await pushNotificationService.initialize(firebaseConfig);
      
      if (initialized) {
        const fcmToken = await pushNotificationService.getToken();
        setToken(fcmToken);

        // Listen for notification clicks
        pushNotificationService.onNotificationClick((data) => {
          setLastNotification({
            title: data.title || 'Notification',
            body: data.body || '',
            data: data,
            timestamp: Date.now()
          });

          // Handle deep linking if provided
          if (data.deepLink) {
            window.location.href = data.deepLink;
          }
        });
      }
    };

    initNotifications();
  }, [userId]);

  const requestPermission = async (): Promise<boolean> => {
    try {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    } catch (error) {
      console.error('Permission request error:', error);
      return false;
    }
  };

  return {
    token,
    lastNotification,
    isSupported,
    requestPermission,
    sendTest: () => pushNotificationService.sendTestNotification()
  };
}

// ============================================================================
// CLOUDFLARE WORKER HANDLER FOR PUSH NOTIFICATIONS
// ============================================================================

export async function sendPushNotification(
  fcmToken: string,
  notification: PushNotificationPayload,
  env: Env
): Promise<boolean> {
  try {
    const message = {
      notification: {
        title: notification.title,
        body: notification.body
      },
      data: notification.data || {},
      webpush: {
        notification: {
          title: notification.title,
          body: notification.body,
          icon: notification.icon || '/images/majay-icon-192.png',
          badge: notification.badge || '/images/majay-badge-72.png',
          requireInteraction: true,
          tag: 'majay-notification',
          vibrate: [100, 50, 100]
        },
        fcmOptions: {
          link: notification.data?.deepLink || '/'
        }
      },
      token: fcmToken
    };

    // Send via Firebase Admin SDK (called from backend)
    const response = await fetch(
      'https://fcm.googleapis.com/v1/projects/{projectId}/messages:send',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${env.FIREBASE_ACCESS_TOKEN}`
        },
        body: JSON.stringify({ message })
      }
    );

    if (!response.ok) {
      console.error('FCM send failed:', await response.text());
      return false;
    }

    return true;
  } catch (error) {
    console.error('Push notification error:', error);
    return false;
  }
}

/**
 * Send bulk notifications to multiple users
 */
export async function sendBulkNotifications(
  fcmTokens: string[],
  notification: PushNotificationPayload,
  env: Env
): Promise<number> {
  let successCount = 0;

  for (const token of fcmTokens) {
    const success = await sendPushNotification(token, notification, env);
    if (success) successCount++;
  }

  return successCount;
}

// ============================================================================
// NOTIFICATION TEMPLATES
// ============================================================================

export const notificationTemplates = {
  newOrder: (orderId: string, total: number): PushNotificationPayload => ({
    title: '🎉 New Order!',
    body: `You received a new order for ${total.toLocaleString()} CFA`,
    data: {
      orderId,
      action: 'view-order',
      deepLink: `/dashboard/orders/${orderId}`
    },
    icon: '/images/order-icon.png'
  }),

  paymentReceived: (amount: number, orderId: string): PushNotificationPayload => ({
    title: '✅ Payment Received',
    body: `${amount.toLocaleString()} CFA received for order ${orderId}`,
    data: {
      orderId,
      action: 'view-payment',
      deepLink: `/dashboard/orders/${orderId}`
    }
  }),

  shipmentReady: (orderId: string): PushNotificationPayload => ({
    title: '📦 Ready to Ship',
    body: `Order ${orderId} is ready to be shipped`,
    data: {
      orderId,
      action: 'view-shipment',
      deepLink: `/dashboard/orders/${orderId}`
    }
  }),

  customerInquiry: (customerName: string, productName: string): PushNotificationPayload => ({
    title: '💬 New Customer Question',
    body: `${customerName} asked about ${productName}`,
    data: {
      action: 'view-chat'
    }
  }),

  lowStock: (productName: string, currentStock: number): PushNotificationPayload => ({
    title: '⚠️ Low Stock Alert',
    body: `${productName} has only ${currentStock} items left`,
    data: {
      action: 'view-products'
    }
  }),

  promotionAlert: (promotion: string): PushNotificationPayload => ({
    title: '🎁 Special Promotion',
    body: promotion,
    data: {
      action: 'view-promotion'
    }
  })
};

// ============================================================================
// SETUP INSTRUCTIONS
// ============================================================================

/**
 * Firebase Cloud Messaging Setup:
 * 
 * 1. Create Firebase project (console.firebase.google.com)
 * 2. Enable Cloud Messaging
 * 3. Generate VAPID key:
 *    - Project Settings → Cloud Messaging
 *    - Generate new key pair
 * 4. Add to .env.local:
 *    NEXT_PUBLIC_FIREBASE_API_KEY=...
 *    NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
 *    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
 *    NEXT_PUBLIC_FIREBASE_APP_ID=...
 *    NEXT_PUBLIC_FIREBASE_VAPID_KEY=...
 * 
 * 5. Create firebase-messaging-sw.js in public/:
 *    importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-app.js');
 *    importScripts('https://www.gstatic.com/firebasejs/9.0.0/firebase-messaging.js');
 *    firebase.initializeApp({...});
 *    const messaging = firebase.messaging();
 * 
 * 6. Register service worker in your app:
 *    if ('serviceWorker' in navigator) {
 *      navigator.serviceWorker.register('/firebase-messaging-sw.js');
 *    }
 */
