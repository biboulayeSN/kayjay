# MAJAY - Complete Integration Infrastructure

## 📍 Overview

This directory contains the complete implementation of Majay's cloud infrastructure, mobile integration, and frontend services:

- **Cloudflare Workers & R2**: Serverless PDF generation, image storage, and webhook handling
- **Capacitor.js**: Native mobile features (iOS/Android)
- **Frontend Integration**: React hooks and service layer for seamless API access

---

## 📁 File Structure

```
majay-project/
├── capacitor.config.ts              # Capacitor configuration
├── capacitor-hooks.ts               # React hooks for native APIs
├── cloudflare-r2-upload.ts          # R2 image upload handler
├── integration-service.ts           # Unified API service layer
├── wrangler.toml                    # Cloudflare Workers config
├── cloudflare-invoice-generator.ts  # PDF generation worker
├── cloudflare-webhook-handler.ts    # Payment webhook handler
├── SETUP_CLOUDFLARE_CAPACITOR.md    # Complete setup guide
└── package.json                     # Frontend dependencies
```

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy example and fill in credentials:
```bash
cp .env.example .env.local
```

### 3. Start Development

```bash
npm run dev
```

### 4. Deploy Cloudflare Workers

```bash
npm install -g wrangler
wrangler deploy
```

---

## 📦 Included Files

### Cloudflare Configuration

#### `wrangler.toml`
- Worker configuration and routes
- R2 bucket binding
- KV namespace for caching
- Environment variables
- Cron trigger for daily jobs

#### `cloudflare-invoice-generator.ts`
**Generates PDF invoices from order data**

Routes:
- `POST /api/invoice` - Generate new PDF
- `GET /api/invoice/:id` - Download PDF
- `GET /api/invoice/list/:storeId` - List invoices

Features:
- PDFKit integration
- Automatic R2 upload
- WhatsApp link generation
- Multi-currency support

#### `cloudflare-webhook-handler.ts`
**Processes payment webhooks and notifications**

Routes:
- `POST /api/webhook/payment` - Handle payments (Wave, Orange Money)
- `POST /api/webhook/order` - Order confirmation
- `POST /api/webhook/message` - WhatsApp messaging
- `GET /api/webhook/status` - Check payment status

Features:
- Payment provider validation
- HMAC signature verification
- Supabase integration
- WhatsApp + Push notifications
- Retry logic with exponential backoff

#### `cloudflare-r2-upload.ts`
**Image upload and management for products**

Routes:
- `POST /api/upload` - Upload image
- `GET /api/images/:productId` - List product images
- `DELETE /api/upload/:key` - Delete image

Features:
- File type validation
- Size limits (5MB)
- Metadata tracking
- CORS configuration
- CDN-ready URLs

### Mobile Integration

#### `capacitor.config.ts`
**Capacitor platform configuration**

Configured Plugins:
- Camera - Product photo capture
- Share - Share links & invoices
- Haptics - Vibration feedback
- Push Notifications - Order alerts
- Geolocation - Location services
- Storage - Local persistence

iOS Requirements:
- iOS 13.0+
- Xcode 12+
- CocoaPods

Android Requirements:
- Android 6.0+ (API 23)
- Android Studio 4.0+
- Gradle 6.0+

#### `capacitor-hooks.ts`
**React hooks for native features**

Available Hooks:
- `useCameraAPI()` - Take photos or pick from gallery
- `useShareAPI()` - Share links and files
- `useHaptics()` - Vibration feedback
- `usePushNotifications()` - Handle push notifications
- `useGeolocation()` - Get GPS coordinates
- `useStorageAPI()` - Persistent key-value storage
- `useCapacitorAPI()` - All plugins combined

Example Usage:
```typescript
import { useCameraAPI } from '@/hooks/useCapacitorPlugins';

function ProductPhotoUpload() {
  const { takePhoto, pickPhotoFromLibrary } = useCameraAPI();

  return (
    <>
      <button onClick={() => takePhoto()}>Camera</button>
      <button onClick={() => pickPhotoFromLibrary()}>Gallery</button>
    </>
  );
}
```

### Frontend Integration

#### `integration-service.ts`
**Unified service layer for all APIs**

Service Groups:
1. **Image Upload** - `uploadProductImage()`, `deleteProductImage()`, `getProductImages()`
2. **Invoices** - `generateInvoicePDF()`, `downloadInvoice()`
3. **Notifications** - `sendWhatsAppMessage()`, `requestPushNotificationPermission()`
4. **Payments** - `initiatePayment()`, `checkPaymentStatus()`
5. **Location** - `trackUserLocation()`
6. **Offline Sync** - `queueOfflineAction()`, `syncOfflineQueue()`

#### `cloudflare-r2-upload.ts`
**Cloudflare R2 upload and image management**

Features:
- File validation and compression
- Presigned URL generation
- Metadata tracking
- Direct R2 uploads
- CDN optimization

---

## 🔧 Configuration

### Environment Variables Required

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Cloudflare
NEXT_PUBLIC_CLOUDFLARE_WORKER_URL=https://api.majay.com
CLOUDFLARE_ACCOUNT_ID=your-account-id
CLOUDFLARE_API_TOKEN=your-api-token

# Payment Providers
WAVE_API_KEY=your-wave-key
ORANGE_MERCHANT_ID=your-merchant-id

# Firebase
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
```

### Cloudflare R2 Setup

```bash
# Create bucket
wrangler r2 bucket create majay-storage

# Configure CORS
# Dashboard → R2 → Bucket → CORS Configuration

# Add custom domain
# majay-cdn.example.com → majay-storage bucket
```

---

## 📱 Mobile Development

### iOS Development

```bash
# Sync files to iOS project
npx cap sync ios

# Open in Xcode
npx cap open ios

# Or build from command line
xcodebuild -workspace ios/App/App.xcworkspace \
  -scheme App \
  -configuration Release
```

### Android Development

```bash
# Sync files to Android project
npx cap sync android

# Open in Android Studio
npx cap open android

# Or build from command line
cd android && ./gradlew assembleRelease
```

### Testing on Device

```bash
# iOS
npx cap open ios
# Then select simulator or connected device in Xcode

# Android
npx cap open android
# Then run on emulator or device
```

---

## 🔌 API Integration Examples

### Upload Product Image

```typescript
import { uploadProductImage } from '@/services/integrationService';

async function handleImageUpload(file: File, productId: string) {
  const result = await uploadProductImage(file, productId, {
    quality: 90,
    onProgress: (progress) => console.log(`${progress}%`)
  });

  if (result.success) {
    console.log('Uploaded to:', result.url);
  }
}
```

### Generate Invoice

```typescript
import { generateInvoicePDF } from '@/services/integrationService';

const invoiceData = {
  orderId: 'ORD-123',
  storeId: 'store-1',
  customerName: 'John Doe',
  customerPhone: '+221771234567',
  items: [
    { productName: 'Product 1', quantity: 2, unitPrice: 10000, total: 20000 }
  ],
  subtotal: 20000,
  tax: 2000,
  shippingCost: 1000,
  total: 23000,
  date: new Date().toISOString()
};

const result = await generateInvoicePDF(invoiceData);
if (result.success) {
  window.open(result.url, '_blank');
}
```

### Share Link (Mobile)

```typescript
import { useShareAPI } from '@/hooks/useCapacitorPlugins';

function ShareBoutiqueButton() {
  const { shareBoutiqueLink } = useShareAPI();

  const handleShare = async () => {
    await shareBoutiqueLink(
      'My Store',
      'https://majay.com/store/my-store'
    );
  };

  return <button onClick={handleShare}>Share</button>;
}
```

### Location Tracking (for Geo-Analytics)

```typescript
import { useGeolocation } from '@/hooks/useCapacitorPlugins';
import { trackUserLocation } from '@/services/integrationService';

function ProductPage({ productId, storeId, userId }: Props) {
  const { getCurrentPosition } = useGeolocation();

  useEffect(() => {
    // Track user location for analytics
    getCurrentPosition().then(position => {
      trackUserLocation(userId, storeId);
    });
  }, [productId]);

  return <div>{/* Product content */}</div>;
}
```

---

## 🧪 Testing

### Unit Tests

```bash
npm run test
```

### Test Files Structure

```
src/
├── __tests__/
│   ├── services/
│   │   └── integration-service.test.ts
│   ├── hooks/
│   │   └── useCameraAPI.test.ts
│   └── utils/
│       └── upload.test.ts
```

### Example Test

```typescript
import { uploadProductImage } from '@/services/integrationService';

describe('uploadProductImage', () => {
  it('should upload image successfully', async () => {
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });
    const result = await uploadProductImage(file, 'product-1');
    
    expect(result.success).toBe(true);
    expect(result.url).toBeDefined();
  });
});
```

---

## 🚢 Deployment

### Cloudflare Workers

```bash
wrangler deploy --env production
```

### Frontend (Vercel)

```bash
vercel deploy --prod
```

### Mobile (iOS)

```bash
xcodebuild -workspace ios/App/App.xcworkspace \
  -scheme App \
  -configuration Release \
  -archivePath build/App.xcarchive \
  archive

xcodebuild -exportArchive \
  -archivePath build/App.xcarchive \
  -exportOptionsPlist ios/App/export.plist \
  -exportPath build/
```

### Mobile (Android)

```bash
cd android
./gradlew bundleRelease
# Upload to Google Play Console
```

---

## 📊 Monitoring

### Cloudflare Analytics

```bash
# View worker logs
wrangler tail

# Monitor R2 usage
# Dashboard → R2 → Analytics
```

### Frontend Monitoring

```typescript
import { useEffect } from 'react';

// Track performance
useEffect(() => {
  window.addEventListener('load', () => {
    const perfData = window.performance.timing;
    const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
    console.log('Page load time:', pageLoadTime);
  });
}, []);
```

---

## 🐛 Troubleshooting

### Cloudflare Issues

| Issue | Solution |
|-------|----------|
| 503 Service Unavailable | Check `wrangler tail` for errors |
| R2 Upload Failed | Verify R2 bucket permissions |
| CORS Error | Update CORS configuration in R2 settings |

### Mobile Issues

| Issue | Solution |
|-------|----------|
| Camera permission denied | Add NSCameraUsageDescription to Info.plist |
| Push notifications not working | Check Firebase configuration |
| Offline sync not working | Clear localStorage and restart app |

### Frontend Issues

| Issue | Solution |
|-------|----------|
| Images not loading | Verify Cloudflare CDN domain is working |
| Payment webhook 401 | Check webhook signature verification |
| Push notifications not received | Verify FCM token is stored and sent to backend |

---

## 📚 Documentation

- [Cloudflare Workers Docs](https://developers.cloudflare.com/workers/)
- [Capacitor Docs](https://capacitorjs.com/docs)
- [Supabase Auth Guide](https://supabase.com/docs/guides/auth)
- [Next.js App Router](https://nextjs.org/docs/app)

---

## 🤝 Contributing

To add new features:

1. Create feature branch: `git checkout -b feature/name`
2. Implement in appropriate file (Worker, Hook, or Service)
3. Add tests: `npm run test`
4. Submit PR with description

---

## 📄 License

MIT - See LICENSE file for details

---

## ✉️ Support

For issues or questions:
1. Check existing GitHub issues
2. Review logs: `wrangler tail`
3. Contact: support@majay.com

