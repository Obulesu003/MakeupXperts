# Makeup K-Xperts Environment Variables
# Copy this file to .env and fill in your values

# ===========================================
# DATABASE
# ===========================================
DATABASE_URL="file:./dev.db"

# ===========================================
# NEXTAUTH
# ===========================================
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-nextauth-secret-here"

# ===========================================
# GOOGLE OAUTH (Optional - for Google Sign-In)
# ===========================================
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""

# ===========================================
# RAZORPAY - PAYMENT GATEWAY
# ===========================================
# Get these from https://dashboard.razorpay.com/app/keys
NEXT_PUBLIC_RAZORPAY_KEY_ID="rzp_live_xxx"
RAZORPAY_KEY_ID="rzp_live_xxx"
RAZORPAY_KEY_SECRET="xxx"
RAZORPAY_WEBHOOK_SECRET=""

# ===========================================
# RAZORPAYX - PAYOUTS (For Artist Payments)
# ===========================================
# Get this from RazorpayX Dashboard (required for Payouts API)
RAZORPAY_ACCOUNT_NUMBER=""

# ===========================================
# CRON JOB SECURITY
# ===========================================
# Random secret to authenticate cron job requests
# Generate with: openssl rand -hex 32
CRON_SECRET=""

# ===========================================
# EMAIL SERVICE (Resend)
# ===========================================
RESEND_API_KEY=""
ADMIN_EMAIL=""

# ===========================================
# SMS SERVICE (Twilio)
# ===========================================
TWILIO_ACCOUNT_SID=""
TWILIO_AUTH_TOKEN=""
TWILIO_PHONE_NUMBER=""

# ===========================================
# AZURE (Optional - File Storage)
# ===========================================
AZURE_STORAGE_CONNECTION_STRING=""
AZURE_STORAGE_CONTAINER_NAME=""

# ===========================================
# UPSTASH REDIS (Optional - Rate Limiting)
# ===========================================
UPSTASH_REDIS_REST_URL=""
UPSTASH_REDIS_REST_TOKEN=""
