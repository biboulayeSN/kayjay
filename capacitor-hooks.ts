// ============================================================================
// CAPACITOR PLUGIN HOOKS
// ============================================================================
// File: src/hooks/useCapacitorPlugins.ts
// Purpose: React hooks for Capacitor native features
// Plugins: Camera, Share, Haptics, Push Notifications, Geolocation, Storage
// ============================================================================

import { useEffect, useState, useCallback } from 'react';
import {
  Camera,
  CameraResultType,
  CameraSource,
  Photo
} from '@capacitor/camera';
import {
  Share,
  ShareResult
} from '@capacitor/share';
import {
  Haptics,
  ImpactStyle
} from '@capacitor/haptics';
import {
  PushNotifications,
  PushNotificationSchema,
  ActionPerformed
} from '@capacitor/push-notifications';
import {
  Geolocation,
  GeolocationPosition
} from '@capacitor/geolocation';
import {
  Preferences
} from '@capacitor/preferences';

// ============================================================================
// CAMERA HOOK
// ============================================================================
/**
 * useCameraAPI - Capture photos from device camera
 * Used by vendors to upload product images
 */
export function useCameraAPI() {
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [error, setError] = useState<string | null>(null);

  const takePhoto = useCallback(async (quality: number = 100) => {
    try {
      const image = await Camera.getPhoto({
        quality: quality,
        allowEditing: true,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Camera
      });

      setPhoto(image);
      setError(null);
      return image;
    } catch (err) {
      setError(err.message);
      console.error('Camera error:', err);
      return null;
    }
  }, []);

  const pickPhotoFromLibrary = useCallback(async () => {
    try {
      const image = await Camera.getPhoto({
        quality: 100,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: CameraSource.Photos
      });

      setPhoto(image);
      setError(null);
      return image;
    } catch (err) {
      setError(err.message);
      console.error('Gallery error:', err);
      return null;
    }
  }, []);

  return {
    photo,
    error,
    takePhoto,
    pickPhotoFromLibrary
  };
}

// ============================================================================
// SHARE HOOK
// ============================================================================
/**
 * useShareAPI - Share boutique links and invoices
 */
export function useShareAPI() {
  const [error, setError] = useState<string | null>(null);

  const shareLink = useCallback(async (
    title: string,
    text: string,
    url: string,
    dialogTitle?: string
  ): Promise<ShareResult | null> => {
    try {
      const result = await Share.share({
        title,
        text,
        url,
        dialogTitle: dialogTitle || 'Share Majay'
      });

      setError(null);
      return result;
    } catch (err) {
      setError(err.message);
      console.error('Share error:', err);
      return null;
    }
  }, []);

  const shareBoutiqueLink = useCallback(async (
    boutiqueName: string,
    boutiqueUrl: string
  ) => {
    return shareLink(
      `Visit ${boutiqueName} on Majay!`,
      `Check out ${boutiqueName}'s amazing products`,
      boutiqueUrl
    );
  }, [shareLink]);

  return {
    error,
    shareLink,
    shareBoutiqueLink
  };
}

// ============================================================================
// HAPTICS HOOK
// ============================================================================
/**
 * useHaptics - Vibration feedback on user actions
 * Used for: Add to cart, checkout, button presses
 */
export function useHaptics() {
  const vibrate = useCallback(async (duration: number = 100) => {
    try {
      await Haptics.vibrate({ duration });
    } catch (err) {
      console.error('Haptics error:', err);
    }
  }, []);

  const impact = useCallback(async (style: 'light' | 'medium' | 'heavy' = 'medium') => {
    try {
      const styleMap = {
        light: ImpactStyle.Light,
        medium: ImpactStyle.Medium,
        heavy: ImpactStyle.Heavy
      };
      await Haptics.impact({ style: styleMap[style] });
    } catch (err) {
      console.error('Impact error:', err);
    }
  }, []);

  const selection = useCallback(async () => {
    try {
      await Haptics.selectionStart();
    } catch (err) {
      console.error('Selection error:', err);
    }
  }, []);

  return {
    vibrate,
    impact,
    selection
  };
}

// ============================================================================
// PUSH NOTIFICATIONS HOOK
// ============================================================================
/**
 * usePushNotifications - Handle Firebase Cloud Messaging
 * Used by vendors: New order alerts, customer inquiries
 */
export function usePushNotifications(userId: string) {
  const [notifications, setNotifications] = useState<PushNotificationSchema[]>([]);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Initialize push notifications
  useEffect(() => {
    const initializePush = async () => {
      try {
        // Register for push notifications
        await PushNotifications.requestPermissions();
        await PushNotifications.register();

        // Get FCM token
        const tokenResult = await PushNotifications.getDeliveryToken();
        setToken(tokenResult.value);

        // Listen for incoming notifications
        PushNotifications.addListener(
          'pushNotificationReceived',
          (notification: PushNotificationSchema) => {
            setNotifications(prev => [...prev, notification]);
            console.log('Notification received:', notification);
          }
        );

        // Listen for notification taps
        PushNotifications.addListener(
          'pushNotificationActionPerformed',
          async (action: ActionPerformed) => {
            console.log('Action performed:', action);
            // Handle notification tap (e.g., navigate to order)
            if (action.notification.data?.orderId) {
              // Navigate to order details
              window.location.href = `/orders/${action.notification.data.orderId}`;
            }
          }
        );

      } catch (err) {
        setError(err.message);
        console.error('Push notification initialization error:', err);
      }
    };

    initializePush();

    // Cleanup listeners
    return () => {
      PushNotifications.removeAllListeners();
    };
  }, []);

  return {
    notifications,
    token,
    error
  };
}

// ============================================================================
// GEOLOCATION HOOK
// ============================================================================
/**
 * useGeolocation - Get device GPS coordinates
 * Used for: Geo-Analytics, location-based features
 */
export function useGeolocation() {
  const [position, setPosition] = useState<GeolocationPosition | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const getCurrentPosition = useCallback(async () => {
    setLoading(true);
    try {
      const coords = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 3600000 // 1 hour cache
      });

      setPosition(coords);
      setError(null);
      return coords;
    } catch (err) {
      setError(err.message);
      console.error('Geolocation error:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const watchPosition = useCallback((
    onSuccess: (position: GeolocationPosition) => void,
    onError?: (error: any) => void
  ) => {
    const id = Geolocation.watchPosition({
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 1000
    }, position => {
      setPosition(position);
      onSuccess(position);
    }, error => {
      setError(error.message);
      onError?.(error);
    });

    return id;
  }, []);

  return {
    position,
    error,
    loading,
    getCurrentPosition,
    watchPosition
  };
}

// ============================================================================
// STORAGE HOOK (Preferences - Key/Value)
// ============================================================================
/**
 * useStorageAPI - Persist data locally on device
 * Used for: User preferences, offline data, cache
 */
export function useStorageAPI() {
  const setItem = useCallback(async (key: string, value: string) => {
    try {
      await Preferences.set({ key, value });
      return true;
    } catch (err) {
      console.error('Storage set error:', err);
      return false;
    }
  }, []);

  const getItem = useCallback(async (key: string): Promise<string | null> => {
    try {
      const { value } = await Preferences.get({ key });
      return value || null;
    } catch (err) {
      console.error('Storage get error:', err);
      return null;
    }
  }, []);

  const removeItem = useCallback(async (key: string) => {
    try {
      await Preferences.remove({ key });
      return true;
    } catch (err) {
      console.error('Storage remove error:', err);
      return false;
    }
  }, []);

  const clear = useCallback(async () => {
    try {
      await Preferences.clear();
      return true;
    } catch (err) {
      console.error('Storage clear error:', err);
      return false;
    }
  }, []);

  return {
    setItem,
    getItem,
    removeItem,
    clear
  };
}

// ============================================================================
// COMPOSITE HOOK - Use Multiple Plugins
// ============================================================================
/**
 * useCapacitorAPI - All plugins in one hook
 */
export function useCapacitorAPI(userId?: string) {
  const camera = useCameraAPI();
  const share = useShareAPI();
  const haptics = useHaptics();
  const notifications = usePushNotifications(userId || '');
  const geolocation = useGeolocation();
  const storage = useStorageAPI();

  return {
    camera,
    share,
    haptics,
    notifications,
    geolocation,
    storage
  };
}
