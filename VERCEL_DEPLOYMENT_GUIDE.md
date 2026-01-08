# 🚀 Vercel Deployment Guide

To deploy **Makeup Xpert** to Vercel, follow these steps to ensure all services (Database, Redis, Email) work correctly in the Live environment.

## 1. Prerequisites
- **GitHub Repository**: Ensure your code is pushed to GitHub.
- **Vercel Account**: Log in to [vercel.com](https://vercel.com).
- **Upstash Redis**: Create a Redis database at [upstash.com](https://upstash.com) (Free tier is sufficient).

## 2. Environment Variables
When importing your project to Vercel, you **MUST** add the following Environment Variables.

### 📦 Database (Azure PostgreSQL)
| Variable | Value Description |
| :--- | :--- |
| `DATABASE_URL` | Your Azure Postgres Connection String (e.g., `postgresql://user:pass@host:5432/db?sslmode=require`) |
| `DIRECT_URL` | Same as `DATABASE_URL` (unless using a pooler like SupAbase/PgBouncer, then this is the direct link) |

### ⚡ Redis (Option A: Azure Redis - *Your Choice*)
| Variable | Value Description |
| :--- | :--- |
| `REDIS_URL` | `rediss://:<password>@<your-name>.redis.cache.windows.net:6380` (Must use `rediss://` for SSL and port `6380`) |
| **Note**     | Ensure "Allow access only via SSL" is enabled in Azure. |

### ⚡ Redis (Option B: Upstash - *Alternative*)
| Variable | Value Description |
| :--- | :--- |
| `UPSTASH_REDIS_REST_URL` | URL from Upstash Dashboard |
| `UPSTASH_REDIS_REST_TOKEN` | Token from Upstash Dashboard |

### 🔐 Auth (NextAuth)
| Variable | Value Description |
| :--- | :--- |
| `NEXTAUTH_URL` | **Recommended:** Leave empty to let Vercel auto-configure, or set to `https://your-project.vercel.app` |
| `NEXTAUTH_SECRET` | A random 32-char string (Generate via `openssl rand -base64 32`) |

### 📧 Email & SMS (Azure Communication Services)
| Variable | Value Description |
| :--- | :--- |
| `AZURE_COMMUNICATION_CONNECTION_STRING` | Your Azure Communication Services connection string |
| `FROM_EMAIL` | Configured sender email address (e.g., `DoNotReply@...`) |

### 💳 Payments (Razorpay)
| Variable | Value Description |
| :--- | :--- |
| `RAZORPAY_KEY_ID` | Your Razorpay Live Key ID |
| `RAZORPAY_KEY_SECRET` | Your Razorpay Live Key Secret |

### ☁️ Storage (Azure Blob)
| Variable | Value Description |
| :--- | :--- |
| `AZURE_STORAGE_CONNECTION_STRING` | Your Azure Storage Account connection string |
| `AZURE_CONTAINER_NAME` | `uploads` (or your container name) |

## 3. Important Configurations

### ✅ Cron Jobs (Queue Processing)
**Pro Tip**: Since Vercel Hobby limits cron jobs to 1/day, I added a **GitHub Action** to run your queue every 5 minutes for FREE.

1.  Go to your GitHub Repo -> **Settings** -> **Secrets and variables** -> **Actions**.
2.  Add:
    *   `VERCEL_APP_URL`: Your deployed URL (e.g., `https://makeup-xpert.vercel.app`)
    *   `CRON_SECRET`: The same random string you used in Vercel.

This handles your Emails & Payouts automatically!

### ✅ Build Command
Vercel should automatically detect:
- **Build Command**: `next build`
- **Output Directory**: `.next`
- **Install Command**: `npm install` (and `postinstall` will run `prisma generate`)

## 4. Final Verification
After deployment:
1.  Go to `https://your-app.vercel.app/admin`.
2.  Login with:
    - **Email**: `makeupxpert.in@gmail.com`
    - **Password**: `@ccesseR831`
3.  Check if Dashboard loads (confirms Database connection).
4.  Trigger a test email (confirms Queue/Redis/Email).
