# ============================================
# MAKEUP XPERT - Environment Variables
# ============================================
# Copy this file to .env.local for local development
# Add these variables to Vercel Dashboard > Settings > Environment Variables

# ============================================
# DATABASE
# ============================================
# Prisma Database URL (PostgreSQL recommended for production)
DATABASE_URL="postgresql://user:password@host:5432/database?sslmode=require"

# ============================================
# AUTHENTICATION (NextAuth.js)
# ============================================
# Generate with: openssl rand -base64 32
NEXTAUTH_SECRET="your-super-secret-key-min-32-chars"
NEXTAUTH_URL="http://localhost:3000"

# Google OAuth (get from console.cloud.google.com)
GOOGLE_CLIENT_ID="your-google-client-id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# ============================================
# EMAIL NOTIFICATIONS (Gmail SMTP)
# ============================================
# Use Gmail App Password (not regular password)
# Generate at: myaccount.google.com > Security > App Passwords
GMAIL_USER="makeupxpert.in@gmail.com"
GMAIL_APP_PASSWORD="xxxx xxxx xxxx xxxx"
FROM_EMAIL="makeupxpert.in@gmail.com"
ADMIN_EMAIL="makeupxpert.in@gmail.com"

# Alternative SMTP (if not using Gmail)
# SMTP_USER=""
# SMTP_PASSWORD=""

# ============================================
# PAYMENTS (Razorpay)
# ============================================
# Get from dashboard.razorpay.com > Settings > API Keys
RAZORPAY_KEY_ID="rzp_test_xxxxxxxxxxxx"
RAZORPAY_KEY_SECRET="your-razorpay-secret"
RAZORPAY_WEBHOOK_SECRET="your-webhook-secret"
RAZORPAY_ACCOUNT_NUMBER="your-account-number"

# Public key for frontend (same as RAZORPAY_KEY_ID)
NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_test_xxxxxxxxxxxx"

# ============================================
# FILE STORAGE (Azure Blob Storage)
# ============================================
# Get from Azure Portal > Storage Account > Access Keys
AZURE_STORAGE_CONNECTION_STRING="DefaultEndpointsProtocol=https;AccountName=xxx;AccountKey=xxx;EndpointSuffix=core.windows.net"
AZURE_STORAGE_CONTAINER_NAME="portfolio-images"

# ============================================
# SMS NOTIFICATIONS (Twilio) - Optional
# ============================================
# Get from console.twilio.com
TWILIO_ACCOUNT_SID="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
TWILIO_AUTH_TOKEN="your-auth-token"
TWILIO_PHONE_NUMBER="+1234567890"
ADMIN_PHONE_NUMBER="+91xxxxxxxxxx"

# ============================================
# CACHING (Redis/Upstash) - Optional
# ============================================
# Option 1: Upstash Redis (Recommended for Vercel)
UPSTASH_REDIS_REST_URL="https://xxx.upstash.io"
UPSTASH_REDIS_REST_TOKEN="your-upstash-token"

# Option 2: Traditional Redis
# REDIS_URL="redis://localhost:6379"

# ============================================
# CRON JOBS
# ============================================
# Secret for authenticating cron endpoints (generate random string)
CRON_SECRET="your-cron-secret-key"

# ============================================
# APPLICATION
# ============================================
# Your production URL (no trailing slash)
NEXT_PUBLIC_APP_URL="https://makeup-xperts.vercel.app"

# Node Environment
NODE_ENV="development"

# ============================================
# VERCEL-SPECIFIC (Auto-set by Vercel)
# ============================================
# VERCEL_URL - Auto-populated
# VERCEL_ENV - Auto-populated (production/preview/development)
