# MAJAY SETUP GUIDE - Cloudflare + Capacitor Integration

## 📋 Table of Contents
1. [Cloudflare Workers Setup](#cloudflare-workers-setup)
2. [Cloudflare R2 Configuration](#cloudflare-r2-configuration)
3. [Capacitor Installation](#capacitor-installation)
4. [Frontend Integration](#frontend-integration)
5. [Environment Variables](#environment-variables)
6. [Deployment](#deployment)

---

## 🚀 Cloudflare Workers Setup

### 1. Install Wrangler CLI

```bash
npm install -g wrangler
```

### 2. Create Wrangler Project

```bash
wrangler init majay-workers
cd majay-workers
```

### 3. Configure wrangler.toml

```toml
name = "majay-workers"
main = "src/index.ts"
compatibility_date = "2024-01-01"

account_id = "your-account-id"
workers_dev = true

# R2 Bucket Binding
[[r2_buckets]]
binding = "MAJAY_BUCKET"
bucket_name = "majay-storage"
preview_bucket_name = "majay-storage-preview"

# Environment Variables
[env.production]
vars = { ENVIRONMENT = "production" }

[env.staging]
vars = { ENVIRONMENT = "staging" }

# Cloudflare KV for caching
[[kv_namespaces]]
binding = "CACHE"
id = "your-kv-id"
preview_id = "your-kv-preview-id"

# Routes configuration
route = "api.majay.com/api/*"
zone_id = "your-zone-id"

# Cron triggers for scheduled jobs
[triggers.crons]
crons = ["0 0 * * *"] # Daily at midnight
```

### 4. Install Dependencies

```bash
npm install @supabase/supabase-js pdfkit @types/pdfkit twilio
npm install --save-dev typescript wrangler
```

### 5. Create Workers Files

Create `src/index.ts`:
```typescript
import invoiceHandler from './handlers/invoice';
import webhookHandler from './handlers/webhook';
import imageHandler from './handlers/images';

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Route requests to appropriate handlers
    if (url.pathname.startsWith('/api/invoice')) {
      return invoiceHandler(request, env, ctx);
    }
    if (url.pathname.startsWith('/api/webhook')) {
      return webhookHandler(request, env, ctx);
    }
    if (url.pathname.startsWith('/api/upload') || url.pathname.startsWith('/api/images')) {
      return imageHandler(request, env, ctx);
    }

    return new Response('Not found', { status: 404 });
  }
};
```

### 6. Deploy to Cloudflare

```bash
# Login to Cloudflare
wrangler login

# Deploy to Workers
wrangler deploy

# Deploy to staging
wrangler deploy --env staging

# Tail logs
wrangler tail
```

---

## 📦 Cloudflare R2 Configuration

### 1. Create R2 Bucket

```bash
wrangler r2 bucket create majay-storage
```

### 2. Configure CORS

Create a `public/r2-cors.json`:
```json
{
  "CORSRules": [
    {
      "AllowedOrigins": ["https://majay.com", "https://app.majay.com"],
      "AllowedMethods": ["GET", "PUT", "POST", "DELETE", "HEAD"],
      "AllowedHeaders": ["*"],
      "ExposeHeaders": ["ETag", "x-amz-version-id"],
      "MaxAgeSeconds": 3000
    }
  ]
}
```

### 3. Setup R2 Custom Domain

```bash
# Add custom domain in Cloudflare Dashboard
# Settings → R2 → Bucket → Custom Domain
# Domain: majay-cdn.example.com
# Zone: example.com
```

### 4. Upload to R2 via CLI

```bash
# Upload a file
wrangler r2 object put majay-storage/images/test.jpg --file test.jpg

# List files
wrangler r2 object list majay-storage

# Delete file
wrangler r2 object delete majay-storage/images/test.jpg
```

---

## 📱 Capacitor Installation

### 1. Install Capacitor CLI

```bash
npm install -g @capacitor/cli
```

### 2. Initialize Capacitor Project

```bash
cd majay-frontend
npx cap init majay com.majay.app
```

### 3. Add Platforms

```bash
# Add iOS
npx cap add ios

# Add Android
npx cap add android
```

### 4. Install Capacitor Plugins

```bash
# Core plugins
npm install @capacitor/core @capacitor/camera @capacitor/share @capacitor/haptics
npm install @capacitor/geolocation @capacitor/preferences
npm install @capacitor/push-notifications

# Optional plugins
npm install @capacitor/app-launcher @capacitor/app
npm install @capacitor/local-notifications @capacitor/clipboard
npm install capacitor-sqlite
```

### 5. Update Capacitor Config

Copy `capacitor.config.ts` to your project root:
```bash
cp ../capacitor.config.ts ./
```

### 6. Build Frontend for Capacitor

```bash
# For Next.js
npm run build
npx cap sync

# This copies the web build to iOS/Android projects
```

### 7. iOS Setup

```bash
# Install iOS dependencies
npx cap sync ios

# Open iOS project in Xcode
npx cap open ios

# In Xcode:
# 1. Select Majay target
# 2. Build Settings → Code Signing Identity = "Apple Development"
# 3. Build & Run on simulator
```

### 8. Android Setup

```bash
# Install Android dependencies
npx cap sync android

# Open Android project in Android Studio
npx cap open android

# In Android Studio:
# 1. Sync Gradle files
# 2. Connect device or start emulator
# 3. Run App button
```

---

## 🔌 Frontend Integration

### 1. Install Integration Libraries

```bash
npm install @capacitor/camera @capacitor/share @capacitor/haptics
npm install @capacitor/geolocation @capacitor/preferences
npm install @capacitor/push-notifications
```

### 2. Add Hooks to React Components

Create `src/hooks/useImageUpload.ts`:
```typescript
import { useCallback, useState } from 'react';
import { useCameraAPI } from './useCapacitorPlugins';
import { uploadProductImage } from '@/services/integrationService';

export function useImageUpload(productId: string) {
  const { takePhoto } = useCameraAPI();
  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const handleUpload = useCallback(async () => {
    try {
      setUploading(true);
      const photo = await takePhoto();
      
      if (photo) {
        const result = await uploadProductImage(photo, productId);
        if (result.success && result.url) {
          setImageUrl(result.url);
        }
      }
    } finally {
      setUploading(false);
    }
  }, [takePhoto, productId]);

  return { imageUrl, uploading, handleUpload };
}
```

### 3. Use in Product Component

```typescript
import { useImageUpload } from '@/hooks/useImageUpload';

export function ProductImageUpload({ productId }: { productId: string }) {
  const { imageUrl, uploading, handleUpload } = useImageUpload(productId);

  return (
    <div>
      <button onClick={handleUpload} disabled={uploading}>
        {uploading ? 'Uploading...' : 'Take Photo'}
      </button>
      {imageUrl && <img src={imageUrl} alt="Product" />}
    </div>
  );
}
```

### 4. Invoice Generation Example

```typescript
import { generateInvoicePDF } from '@/services/integrationService';

export async function handleGenerateInvoice(orderData: any) {
  const result = await generateInvoicePDF({
    orderId: orderData.id,
    storeId: orderData.store_id,
    customerName: orderData.customer_name,
    customerPhone: orderData.customer_phone,
    items: orderData.items,
    subtotal: orderData.subtotal,
    tax: orderData.tax,
    shippingCost: orderData.shipping_cost,
    total: orderData.total,
    date: new Date().toISOString()
  });

  if (result.success) {
    // Download or share PDF
    window.open(result.url, '_blank');
  }
}
```

---

## 🔑 Environment Variables

### Cloudflare Workers (.env.production)

```env
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-role-key

# Twilio (WhatsApp)
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_WHATSAPP_NUMBER=whatsapp:+1234567890

# Payment Providers
WAVE_API_KEY=your-wave-api-key
ORANGE_MONEY_API_KEY=your-orange-money-key
ORANGE_MERCHANT_ID=your-merchant-id

# Firebase (Push Notifications)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
```

### Frontend (.env.local)

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Cloudflare Workers
NEXT_PUBLIC_CLOUDFLARE_WORKER_URL=https://api.majay.com

# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
```

---

## 📤 Deployment

### 1. Deploy Cloudflare Workers

```bash
cd majay-workers
wrangler deploy --env production
```

### 2. Deploy Next.js Frontend

```bash
cd majay-frontend
npm run build
npm run start
```

Or use Vercel:
```bash
vercel deploy --prod
```

### 3. Deploy Mobile Apps

#### iOS

```bash
# In iOS folder
xcodebuild -workspace Majay.xcworkspace \
  -scheme Majay \
  -configuration Release \
  -derivedDataPath build
```

#### Android

```bash
# In Android folder
./gradlew assembleRelease
```

### 4. Configure Payment Webhooks

Register webhook URLs with payment providers:

**Wave (Senegal)**
```
https://api.majay.com/api/webhook/payment
```

**Orange Money (Multiple Countries)**
```
https://api.majay.com/api/webhook/orange-money
```

**Bank Transfers**
```
https://api.majay.com/api/webhook/bank-transfer
```

---

## ✅ Verification Checklist

- [ ] Cloudflare Workers deployed
- [ ] R2 bucket created and CORS configured
- [ ] Capacitor plugins installed
- [ ] iOS build tested on simulator/device
- [ ] Android build tested on emulator/device
- [ ] Environment variables configured
- [ ] Payment webhooks registered
- [ ] Firebase Cloud Messaging setup
- [ ] WhatsApp Business API configured
- [ ] Frontend integration tested

---

## 📞 Support

For issues:
1. Check Wrangler logs: `wrangler tail`
2. Check R2 bucket permissions in Cloudflare Dashboard
3. Verify Capacitor plugins are properly installed: `npx cap list`
4. Test offline functionality in DevTools

