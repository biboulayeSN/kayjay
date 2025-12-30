# Deployment Checklist & Quick Start

## 🚀 Pre-Deployment Setup (30 minutes)

### Environment Variables
- [ ] Copy `.env.example` to `.env.local`
- [ ] Get Supabase credentials from https://app.supabase.com
  - [ ] `NEXT_PUBLIC_SUPABASE_URL`
  - [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  - [ ] `SUPABASE_SERVICE_ROLE_KEY`
- [ ] Get Cloudflare Account ID from https://dash.cloudflare.com
  - [ ] `CLOUDFLARE_ACCOUNT_ID`
  - [ ] `CLOUDFLARE_API_TOKEN` (create at Settings → API Tokens)

### Local Testing (5 minutes)
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Visit http://localhost:3000
# Test: Sign up → Verify email → Login → Access /dashboard
```

### Build Verification (2 minutes)
```bash
# Create production build
npm run build

# Check for build errors
echo "✅ Build successful if no errors above"
```

---

## 📋 Cloudflare Setup (15 minutes)

### Step 1: Create Cloudflare Pages Project
```bash
# Login to Cloudflare
wrangler login

# Create Pages project
wrangler pages project create majay-vendor-dashboard
```

### Step 2: Connect GitHub Repository
1. Go to https://dash.cloudflare.com → Pages
2. Click "Create project"
3. Select your GitHub repository
4. Build settings:
   - Framework preset: None (Custom)
   - Build command: `npm run build`
   - Build output directory: `.next`
5. Click "Save and Deploy"

### Step 3: Setup Environment Variables on Cloudflare
1. Go to **Pages** → **majay-vendor-dashboard** → **Settings** → **Environment variables**
2. Add for **Production**:
   ```
   NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJ...
   SUPABASE_SERVICE_ROLE_KEY = eyJ... (Mark as Secret)
   ```
3. Add for **Preview**:
   ```
   NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co (dev)
   NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJ... (dev key)
   ```

### Step 4: Setup Custom Domain (Optional)
1. Go to **Custom domains** tab
2. Add domain: `app.majay.com`
3. Update DNS if needed

---

## 📦 Supabase Setup (20 minutes)

### Step 1: Create Project
1. Go to https://app.supabase.com
2. Click "New Project"
3. Fill in:
   - Name: `majay-production`
   - Database Password: Generate strong password
   - Region: Select your region
4. Wait for project activation (5 minutes)

### Step 2: Deploy Database Schema
```bash
# Clone your schema SQL files
cp schema/*.sql supabase/migrations/

# Link project
supabase link --project-ref your-project-ref

# Push migrations
supabase db push
```

### Step 3: Enable Authentication
1. Go to **Authentication** → **Providers**
2. Enable **Email** provider:
   - Email confirmations: ON
   - Confirm email before signup: OFF (first time)
3. Test email:
   - Go to **Email Templates**
   - Verify templates are correct

### Step 4: Create Test User
```sql
-- In Supabase SQL Editor
INSERT INTO auth.users (
  id, email, encrypted_password, email_confirmed_at, created_at, updated_at
) VALUES (
  gen_random_uuid(),
  'test@example.com',
  crypt('password123', gen_salt('bf')),
  now(),
  now(),
  now()
);
```

---

## 🔐 Security Setup (10 minutes)

### Step 1: Setup RLS (Row Level Security)
```sql
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;

-- Example: Users can only access their own store
CREATE POLICY "Users can view own store"
  ON stores FOR SELECT
  USING (auth.uid() = user_id);
```

### Step 2: Setup Cloudflare Firewall
1. Go to **Security** → **WAF** → **Firewall rules**
2. Create rule:
   ```
   (cf.threat_score >= 50) → Block
   ```

### Step 3: Enable DDoS Protection
Already enabled by default on Cloudflare

---

## 🧪 Post-Deployment Tests (15 minutes)

### Smoke Tests
```bash
# Test homepage
curl https://app.majay.com

# Test API endpoint
curl https://app.majay.com/api/dashboard/products?storeId=test

# Test authentication
# Visit https://app.majay.com/auth/signup
```

### Functional Tests
- [ ] Sign up flow works
- [ ] Email confirmation sent
- [ ] Login with credentials works
- [ ] Dashboard loads with data
- [ ] Products API returns data
- [ ] Orders API returns data

### Performance Tests
```bash
# Check Core Web Vitals
# Go to: https://pagespeed.web.dev
# Test: https://app.majay.com

# Should achieve:
# - LCP < 2.5s (Largest Contentful Paint)
# - FID < 100ms (First Input Delay)
# - CLS < 0.1 (Cumulative Layout Shift)
```

---

## 📊 Monitoring Setup (10 minutes)

### Cloudflare Analytics
1. Go to **Analytics** → **Web Analytics**
2. Monitor:
   - Request count
   - Error rate
   - Page load time
   - Bot traffic

### Supabase Monitoring
1. Go to **Database** → **Logs**
2. View:
   - Query performance
   - Error logs
   - Real-time activity

### Optional: Sentry Error Tracking
```bash
npm install @sentry/nextjs
```

---

## 🚨 Troubleshooting

### Issue: "Build fails on Cloudflare"
**Solution:**
```bash
# Check local build
npm run build

# Check Node version matches Cloudflare (18+)
node --version
```

### Issue: "Supabase connection fails"
**Solution:**
```bash
# Verify env vars on Cloudflare
# Redeploy after adding missing variables

# Test Supabase connection locally
curl "https://your-project.supabase.co/rest/v1/users" \
  -H "apikey: YOUR_ANON_KEY"
```

### Issue: "Users can't signup"
**Solution:**
1. Check Supabase Email provider is enabled
2. Check SMTP settings (Settings → Email)
3. Check email template is correct

---

## 📈 Next Steps After Deployment

### Week 1
- [ ] Monitor error rates and performance
- [ ] Test payment integrations (Wave, Orange Money)
- [ ] Test WhatsApp integration (Twilio)
- [ ] Gather user feedback

### Week 2-3
- [ ] Build Client Storefront (40 hours)
- [ ] Integrate real payment processing
- [ ] Setup email campaigns (SendGrid)

### Month 2
- [ ] Build Mobile App (iOS + Android)
- [ ] Setup Analytics & Reporting
- [ ] Advanced features (Trend Radar, Geo-Analytics)

---

## 📚 Key Documentation

- **Deployment Guide**: See [DEPLOYMENT.md](DEPLOYMENT.md)
- **Supabase Docs**: https://supabase.com/docs
- **Cloudflare Pages**: https://developers.cloudflare.com/pages/
- **Next.js Docs**: https://nextjs.org/docs

---

## 🎯 Success Criteria

✅ Application is live at custom domain  
✅ Users can sign up and login  
✅ Dashboard loads with real Supabase data  
✅ API endpoints return correct data  
✅ Core Web Vitals are good  
✅ No critical errors in monitoring  
✅ Database backups configured  
✅ Monitoring alerts setup  

---

## 💬 Support & Help

- **Issues?** Check GitHub Issues
- **Questions?** See DEPLOYMENT.md for detailed steps
- **Bugs?** Create issue with logs from:
  - Browser console (F12)
  - Cloudflare logs (wrangler logs)
  - Supabase logs (Logs tab)
