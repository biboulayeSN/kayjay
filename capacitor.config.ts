// ============================================================================
// CAPACITOR CONFIGURATION
// ============================================================================
// File: capacitor.config.ts
// Purpose: Configure Capacitor for iOS/Android native features
// Mobile Platform: iOS 13+, Android 6.0+
// ============================================================================

import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.majay.app',
  appName: 'Majay',
  webDir: 'out', // Next.js build output
  server: {
    androidScheme: 'https',
    iosPrefixDefault: true
  },

  // ========================================================================
  // PLUGINS CONFIGURATION
  // ========================================================================
  plugins: {
    
    // -------- CAMERA API --------
    // Capture product photos from device camera
    Camera: {
      permission: 'Camera permission allows Majay to capture product photos'
    },

    // -------- SHARE API --------
    // Share boutique links and invoices
    Share: {
      permission: 'Share permission allows Majay to share links and documents'
    },

    // -------- HAPTICS --------
    // Vibration feedback on cart actions
    Haptics: {},

    // -------- PUSH NOTIFICATIONS --------
    // Firebase Cloud Messaging for order alerts
    PushNotifications: {
      presentationOptions: ['badge', 'sound', 'alert']
    },

    // -------- GEOLOCATION --------
    // GPS coordinates for Geo-Analytics
    Geolocation: {
      permission: 'Geolocation permission allows Majay to enhance your shopping experience'
    },

    // -------- STORAGE (SQLITE) --------
    // Offline data persistence
    SqliteConnection: {
      iosDatabaseLocation: 'Library/SQLiteConnection',
      androidDatabaseLocation: 'databases'
    },

    // -------- APP LAUNCHER --------
    // Open external apps (WhatsApp, Maps, etc.)
    AppLauncher: {}
  }
};

export default config;

// ============================================================================
// PLATFORM-SPECIFIC CONFIGURATIONS
// ============================================================================

// iOS Configuration
export const iosConfig = {
  // Info.plist entries
  NSCameraUsageDescription: 'Majay needs access to your camera to capture product photos',
  NSPhotoLibraryUsageDescription: 'Majay needs access to your photo library',
  NSLocationWhenInUseUsageDescription: 'Majay needs your location for Geo-Analytics',
  NSLocationAlwaysAndWhenInUseUsageDescription: 'Majay needs your location for better recommendations',
  NSMotionUsageDescription: 'Majay uses motion for haptic feedback',
  
  // Deployment target
  IPHONEOS_DEPLOYMENT_TARGET: '13.0',
  
  // Sign certificates
  DEVELOPMENT_TEAM: process.env.IOS_DEVELOPMENT_TEAM || '',
  CODE_SIGN_IDENTITY: 'iPhone Developer',
  PROVISIONING_PROFILE_SPECIFIER: 'match Development *'
};

// Android Configuration
export const androidConfig = {
  // SDK versions
  compileSdkVersion: 33,
  minSdkVersion: 23,
  targetSdkVersion: 33,
  
  // Permissions (handled in AndroidManifest.xml)
  permissions: [
    'android.permission.CAMERA',
    'android.permission.READ_EXTERNAL_STORAGE',
    'android.permission.WRITE_EXTERNAL_STORAGE',
    'android.permission.ACCESS_FINE_LOCATION',
    'android.permission.ACCESS_COARSE_LOCATION',
    'android.permission.VIBRATE',
    'android.permission.INTERNET',
    'com.google.android.c2dm.permission.RECEIVE'
  ]
};
