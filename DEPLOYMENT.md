# Deployment Guide: Majay to Cloudflare + Supabase

Complete step-by-step instructions for deploying the Majay vendor dashboard to production.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Supabase Setup](#supabase-setup)
3. [Cloudflare Setup](#cloudflare-setup)
4. [Environment Configuration](#environment-configuration)
5. [Local Development](#local-development)
6. [Deployment Steps](#deployment-steps)
7. [Post-Deployment](#post-deployment)
8. [Monitoring & Troubleshooting](#monitoring--troubleshooting)

---

## Prerequisites

### Required Accounts
- [ ] Supabase account (https://supabase.com)
- [ ] Cloudflare account (https://dash.cloudflare.com)
- [ ] GitHub account with repository access
- [ ] Node.js 18+ installed locally
- [ ] npm or yarn package manager

### Required Tools
```bash
# Install Wrangler CLI for Cloudflare
npm install -g @cloudflare/wrangler

# Install Supabase CLI
npm install -g supabase

# Authenticate with Cloudflare
wrangler login

# Authenticate with Supabase
supabase login
```

---

## Supabase Setup

### 1. Create Supabase Project

```bash
# Create new project via CLI
supabase projects create --name "majay-production" --region "us-east-1"
```

Or manually:
1. Go to https://app.supabase.com
2. Click "New Project"
3. Fill in project details:
   - Name: `majay-production`
   - Database Password: (generate secure password)
   - Region: Choose closest to your users
4. Click "Create new project"

### 2. Get Supabase Credentials

From your project dashboard:
1. Go to **Settings** → **API**
2. Copy these values:
   - `Project URL` (NEXT_PUBLIC_SUPABASE_URL)
   - `anon public` key (NEXT_PUBLIC_SUPABASE_ANON_KEY)
   - `service_role` key (SUPABASE_SERVICE_ROLE_KEY) - **Keep this secret!**

### 3. Deploy Database Schema

Create migration files in `supabase/migrations/`:

```bash
# Create migrations directory
mkdir -p supabase/migrations

# Copy your SQL schema to migrations folder
# Example: supabase/migrations/20250101000000_init.sql
```

Then run:

```bash
# Link to your Supabase project
supabase link --project-ref your-project-ref

# Push migrations to production
supabase db push
```

### 4. Enable Authentication

1. Go to **Authentication** → **Providers** in Supabase
2. Enable "Email" provider:
   - Allow signups: ON
   - Confirm email: ON
   - Email verification type: "magic link" or "change token"

3. Configure email templates (optional):
   - Go to **Email Templates**
   - Customize signup, confirmation, and password reset emails

### 5. Setup Row-Level Security (RLS)

Enable RLS on all tables:

```sql
-- Enable RLS on tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

-- Example policy: Users can only see their own store
CREATE POLICY "Users can view their own store"
  ON stores FOR SELECT
  USING (auth.uid() = user_id);
```

---

## Cloudflare Setup

### 1. Add Domain to Cloudflare

1. Go to https://dash.cloudflare.com
2. Add your domain (e.g., `majay.com`)
3. Update your domain's nameservers to Cloudflare's
4. Wait for domain to activate (5-30 minutes)

### 2. Create Cloudflare Pages Project

```bash
# Via CLI
wrangler pages project create majay-vendor-dashboard

# Or manually:
# 1. Go to Cloudflare Dashboard → Pages
# 2. Click "Create project"
# 3. Connect your GitHub repository
# 4. Select branch to deploy from (main)
```

### 3. Create R2 Storage Bucket

```bash
# Create bucket for product images
wrangler r2 bucket create majay-storage

# Create preview bucket (for development)
wrangler r2 bucket create majay-storage-preview
```

### 4. Create KV Namespace (for sessions/caching)

```bash
# Production KV
wrangler kv:namespace create majay-kv --preview false

# Preview KV (development)
wrangler kv:namespace create majay-kv --preview true
```

### 5. Setup Custom Domain

1. Go to **Pages** → **majay-vendor-dashboard**
2. Click **Custom domains**
3. Add your domain: `app.majay.com`
4. Cloudflare will automatically create DNS record

---

## Environment Configuration

### 1. Create `.env.example` Template

Already created at `/.env.example` with all required variables.

### 2. Create `.env.local` (Local Development)

```bash
# Copy template
cp .env.example .env.local

# Edit with your local values
nano .env.local
```

Fill in all values:
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Cloudflare
CLOUDFLARE_ACCOUNT_ID=your-account-id
CLOUDFLARE_API_TOKEN=your-api-token
CLOUDFLARE_R2_BUCKET_NAME=majay-storage

# Payment Gateways
WAVE_API_KEY=your-wave-key
ORANGE_MONEY_API_KEY=your-orange-key

# Twilio (WhatsApp/SMS)
TWILIO_ACCOUNT_SID=your-twilio-sid
TWILIO_AUTH_TOKEN=your-twilio-token
```

### 3. Setup Cloudflare Pages Environment Variables

1. Go to **Pages** → **majay-vendor-dashboard**
2. Click **Settings** → **Environment variables**
3. Add variables for **Preview** and **Production**:

**Production Variables:**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (secret)
- `WAVE_API_KEY` (secret)
- `ORANGE_MONEY_API_KEY` (secret)
- `TWILIO_ACCOUNT_SID` (secret)
- `TWILIO_AUTH_TOKEN` (secret)

### 4. Setup GitHub Secrets

For GitHub Actions CI/CD:

1. Go to GitHub repo → **Settings** → **Secrets and variables** → **Actions**
2. Add secrets:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

```bash
# Or set via gh CLI
gh secret set CLOUDFLARE_API_TOKEN --body "your-token"
gh secret set CLOUDFLARE_ACCOUNT_ID --body "your-account-id"
```

---

## Local Development

### 1. Setup Local Environment

```bash
# Clone repository
git clone https://github.com/your-org/majay.git
cd majay

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local with your values
```

### 2. Setup Supabase Locally (Optional)

```bash
# Install Supabase CLI
npm install -g supabase

# Start local Supabase instance
supabase start

# This creates:
# - PostgreSQL database
# - Supabase services
# - Local API endpoint (usually http://localhost:54321)
```

Update `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-local-anon-key
```

### 3. Run Development Server

```bash
# Start Next.js development server
npm run dev

# App will be available at http://localhost:3000

# In another terminal, run type checking
npm run type-check --watch
```

### 4. Test Authentication Flow

1. Navigate to http://localhost:3000
2. Click "Get Started"
3. Sign up with test account
4. Verify email (check console in Supabase dashboard)
5. Login with credentials
6. Access dashboard

---

## Deployment Steps

### Step 1: Push to GitHub

```bash
# Commit all changes
git add .
git commit -m "feat: setup Next.js app structure and Cloudflare deployment"

# Push to main branch
git push origin main
```

### Step 2: Automatic Deployment via GitHub Actions

The workflow in `.github/workflows/deploy.yml` will:
1. Run on every push to `main` or `develop`
2. Install dependencies
3. Run linting and type checks
4. Build Next.js application
5. Deploy to Cloudflare Pages
6. Comment on pull requests with deployment status

**Monitor deployment:**
1. Go to GitHub repo → **Actions** tab
2. Click the workflow run
3. Watch the build progress
4. Check Cloudflare Pages dashboard for deployment status

### Step 3: Manual Deployment (If Needed)

```bash
# Build locally
npm run build

# Deploy to Cloudflare Pages
wrangler pages deploy .next/standalone

# Or deploy entire project
wrangler pages deploy
```

### Step 4: Verify Deployment

1. Visit your Pages URL: `https://your-project.pages.dev`
2. Test authentication:
   - Sign up with test email
   - Login
   - Access dashboard
3. Test API endpoints:
   ```bash
   curl https://app.majay.com/api/dashboard/products?storeId=test-store
   ```

---

## Post-Deployment

### 1. Setup Custom Domain SSL/TLS

1. Go to **Pages** → **Custom domains** → your domain
2. Cloudflare automatically provides SSL certificate
3. Set minimum TLS version to 1.2 in **SSL/TLS** settings

### 2. Configure CDN Caching

1. Go to **Caching** → **Cache Rules**
2. Create rule for static assets:
   ```
   Condition: (cf.cache_status = "HIT")
   Action: Cache on Browser TTL = 24 hours
   ```

### 3. Setup Monitoring

#### Sentry Error Tracking
```bash
npm install @sentry/nextjs
```

Create `sentry.client.config.ts` and `sentry.server.config.ts`

#### CloudFlare Analytics
- Go to **Analytics & Logs** → **Web Analytics**
- Enable Web Analytics for your domain
- View metrics at https://analytics.cloudflare.com

### 4. Setup Backup & Recovery

Supabase automatic backups:
1. Go to **Settings** → **Backups**
2. Backups are automatically created daily
3. Retention: 7 days (or more with Pro plan)

Manual backup:
```bash
# Backup Supabase database
supabase db pull

# This creates a SQL file with all schema and data
```

### 5. Performance Optimization

#### Image Optimization
- Next.js automatic image optimization
- Images served from Cloudflare CDN
- WebP conversion for modern browsers

#### Database Connection Pooling
- Supabase includes pgBouncer connection pooling
- Use pooled connection string in production (found in connection settings)

#### Cache Control Headers
```typescript
// In next.config.ts
async headers() {
  return [{
    source: '/api/:path*',
    headers: [{
      key: 'Cache-Control',
      value: 'public, max-age=3600'
    }]
  }]
}
```

---

## Monitoring & Troubleshooting

### Common Issues

#### Issue: "NEXT_PUBLIC_SUPABASE_URL is required"
**Solution:**
- Add `NEXT_PUBLIC_SUPABASE_URL` to Cloudflare Pages env variables
- Redeploy application

#### Issue: "Users can't signup"
**Check:**
1. Supabase Email provider is enabled
2. Email service is configured (Settings → Email)
3. Check Supabase logs for errors

#### Issue: "Images not loading"
**Check:**
1. R2 bucket exists and is configured
2. CORS policy allows your domain
3. Check Cloudflare R2 logs

#### Issue: "Database queries failing"
**Check:**
1. RLS policies allow access
2. `SUPABASE_SERVICE_ROLE_KEY` is set for server requests
3. Database schema is deployed

### Debugging

#### View Cloudflare Pages Logs
```bash
# Tail real-time logs
wrangler pages deployment tail
```

#### View Supabase Logs
```bash
# View database logs
supabase logs --follow

# View function logs
supabase functions logs
```

#### Enable Debug Mode Locally
```env
DEBUG=majay:* npm run dev
```

### Performance Monitoring

Check Core Web Vitals:
1. Go to Cloudflare Dashboard → **Analytics**
2. Monitor:
   - First Contentful Paint (FCP)
   - Largest Contentful Paint (LCP)
   - Cumulative Layout Shift (CLS)

---

## Production Checklist

- [ ] All environment variables set in Cloudflare Pages
- [ ] Custom domain configured with SSL
- [ ] Database backups enabled
- [ ] Monitoring setup (Sentry, Cloudflare Analytics)
- [ ] Rate limiting configured
- [ ] CORS policy verified
- [ ] Firewall rules configured
- [ ] DDoS protection enabled (Cloudflare default)
- [ ] WAF rules configured
- [ ] Email service configured (for signup verification)
- [ ] Payment gateway webhooks tested
- [ ] R2 bucket CORS configured
- [ ] Database RLS policies verified
- [ ] API rate limits configured
- [ ] Health check endpoint configured

---

## Next Steps

After successful deployment:

1. **Build Client Storefront** (40 hours)
   - Product listing pages
   - Shopping cart
   - Checkout flow
   - Payment integration

2. **Mobile App** (20 hours)
   - iOS build
   - Android build
   - App store submission

3. **Advanced Features** (40 hours)
   - Trend Radar (top 100 products)
   - Geo-Analytics with heatmap
   - SMS/Email marketing

---

For additional help, refer to:
- [Cloudflare Pages Docs](https://developers.cloudflare.com/pages/)
- [Supabase Docs](https://supabase.com/docs)
- [Next.js Docs](https://nextjs.org/docs)
