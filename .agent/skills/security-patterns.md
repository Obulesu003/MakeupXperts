# 🔐 Security Patterns Skill

Comprehensive security reference for implementing and auditing security.

---

## OWASP Top 10 (2021) - Full Reference

### A01: Broken Access Control

**Vulnerability Patterns:**
```typescript
// ❌ BAD - No ownership check (IDOR)
const order = await prisma.order.findUnique({ where: { id: orderId } });
return order; // Anyone can access any order!

// ✅ GOOD - Ownership verified
const order = await prisma.order.findUnique({
  where: { id: orderId, userId: session.user.id }
});
if (!order) return { error: 'Not found' }; // 404 also hides existence
```

**Complete Auth Pattern:**
```typescript
import { getServerSession } from 'next-auth';
import { NextResponse } from 'next/server';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  // 1. Authentication
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2. Authorization - Role check
  if (session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // 3. Authorization - Resource ownership (for non-admin)
  const resource = await prisma.resource.findUnique({
    where: { id: params.id }
  });
  if (!resource) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  if (resource.userId !== session.user.id && session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  return NextResponse.json(resource);
}
```

**Path Traversal Prevention:**
```typescript
// ❌ BAD
const filepath = path.join(uploadsDir, req.query.filename);

// ✅ GOOD
const filename = path.basename(req.query.filename);
if (!filename || filename.includes('..')) {
  return { error: 'Invalid filename' };
}
const filepath = path.join(uploadsDir, filename);
```

---

### A02: Cryptographic Failures

**Password Hashing:**
```typescript
import bcrypt from 'bcrypt';

// Hashing
const SALT_ROUNDS = 12; // Minimum 10, recommended 12
const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

// Verification
const isValid = await bcrypt.compare(inputPassword, hashedPassword);
```

**Secret Management:**
```typescript
// ❌ BAD - Hardcoded secrets
const apiKey = 'sk_live_abc123';

// ✅ GOOD - Environment variables
const apiKey = process.env.API_KEY;
if (!apiKey) throw new Error('API_KEY not configured');

// ✅ BETTER - Vault/Secret Manager
import { SecretsManager } from '@aws-sdk/client-secrets-manager';
const secret = await secretsManager.getSecretValue({ SecretId: 'api-key' });
```

**Sensitive Data in Transit:**
```typescript
// next.config.js - Force HTTPS
module.exports = {
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }
      ]
    }];
  }
};
```

---

### A03: Injection

**SQL Injection Prevention:**
```typescript
// ❌ BAD - String concatenation
const query = `SELECT * FROM users WHERE id = '${userId}'`;

// ✅ GOOD - Prisma (parameterized by default)
const user = await prisma.user.findUnique({ where: { id: userId } });

// ✅ GOOD - Raw SQL with parameters
const users = await prisma.$queryRaw`SELECT * FROM users WHERE id = ${userId}`;
```

**XSS Prevention:**
```typescript
// React automatically escapes (safe by default)
return <div>{userInput}</div>;

// ❌ DANGEROUS - Only if absolutely necessary
return <div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />;

// If you must use it, sanitize first:
import DOMPurify from 'dompurify';
const sanitizedHtml = DOMPurify.sanitize(userInput);
```

**Command Injection Prevention:**
```typescript
// ❌ BAD
exec(`convert ${userInput} output.png`);

// ✅ GOOD - Use array form
execFile('convert', [sanitizedInput, 'output.png']);
```

---

### A04: Insecure Design

**Rate Limiting:**
```typescript
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(10, "1 m"), // 10 requests per minute
});

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") ?? "127.0.0.1";
  const { success, limit, remaining } = await ratelimit.limit(ip);
  
  if (!success) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "X-RateLimit-Remaining": remaining.toString() } }
    );
  }
  // ... rest of handler
}
```

**Account Lockout:**
```typescript
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

async function handleLogin(email: string, password: string) {
  const attempts = await redis.get(`login_attempts:${email}`);
  
  if (attempts >= MAX_ATTEMPTS) {
    const lockoutTime = await redis.get(`lockout:${email}`);
    if (Date.now() < lockoutTime) {
      return { error: 'Account locked. Try again later.' };
    }
  }

  const user = await verifyCredentials(email, password);
  if (!user) {
    await redis.incr(`login_attempts:${email}`);
    if (attempts + 1 >= MAX_ATTEMPTS) {
      await redis.set(`lockout:${email}`, Date.now() + LOCKOUT_DURATION);
    }
    return { error: 'Invalid credentials' };
  }

  await redis.del(`login_attempts:${email}`);
  return { success: true, user };
}
```

---

### A05: Security Misconfiguration

**Required Security Headers:**
```typescript
// next.config.js
const securityHeaders = [
  { key: 'X-DNS-Prefetch-Control', value: 'on' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { 
    key: 'Content-Security-Policy', 
    value: `
      default-src 'self';
      script-src 'self' 'unsafe-inline' 'unsafe-eval';
      style-src 'self' 'unsafe-inline';
      img-src 'self' data: https:;
      font-src 'self';
      connect-src 'self' https://api.example.com;
    `.replace(/\s+/g, ' ').trim()
  },
];

module.exports = {
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};
```

---

### A06: Vulnerable Components

**Dependency Scanning:**
```bash
# Check for vulnerabilities
npm audit
npm audit --audit-level=high

# Update packages
npm update
npx npm-check-updates -u

# Check for outdated
npm outdated
```

**Package Lock:**
```json
// package.json - Lock versions
{
  "dependencies": {
    "next": "14.0.4",  // Exact version
    "react": "^18.2.0" // Caret = minor updates only
  }
}
```

---

### A07: Identification and Authentication Failures

**Password Policy:**
```typescript
import { z } from 'zod';

const passwordSchema = z.string()
  .min(12, 'Password must be at least 12 characters')
  .regex(/[A-Z]/, 'Must contain uppercase letter')
  .regex(/[a-z]/, 'Must contain lowercase letter')
  .regex(/[0-9]/, 'Must contain number')
  .regex(/[^A-Za-z0-9]/, 'Must contain special character')
  .refine(
    (val) => !commonPasswords.includes(val.toLowerCase()),
    'Password is too common'
  );
```

**Session Security:**
```typescript
// next-auth config
export const authOptions: NextAuthOptions = {
  session: {
    strategy: 'jwt',
    maxAge: 15 * 60, // 15 minutes
  },
  jwt: {
    maxAge: 15 * 60,
  },
  cookies: {
    sessionToken: {
      options: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
      },
    },
  },
};
```

---

### A08: Software and Data Integrity Failures

**Webhook Signature Verification:**
```typescript
import crypto from 'crypto';

function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get('x-signature');
  
  if (!verifyWebhookSignature(body, signature, process.env.WEBHOOK_SECRET)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }
  // Process webhook...
}
```

**File Upload Validation:**
```typescript
import { fileTypeFromBuffer } from 'file-type';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE = 5 * 1024 * 1024; // 5MB

async function validateUpload(file: File) {
  // Size check
  if (file.size > MAX_SIZE) {
    throw new Error('File too large');
  }

  // Magic byte validation (not just extension)
  const buffer = Buffer.from(await file.arrayBuffer());
  const type = await fileTypeFromBuffer(buffer);
  
  if (!type || !ALLOWED_TYPES.includes(type.mime)) {
    throw new Error('Invalid file type');
  }

  return { valid: true, type: type.mime };
}
```

---

### A09: Security Logging and Monitoring Failures

**Security Event Logging:**
```typescript
interface SecurityEvent {
  timestamp: string;
  event: string;
  userId?: string;
  ip: string;
  userAgent: string;
  details: Record<string, any>;
  severity: 'INFO' | 'WARN' | 'CRITICAL';
}

function logSecurityEvent(event: SecurityEvent) {
  // Structured logging
  console.log(JSON.stringify({
    ...event,
    timestamp: new Date().toISOString(),
    service: 'auth',
  }));
  
  // Alert on critical events
  if (event.severity === 'CRITICAL') {
    sendAlertToSecurityTeam(event);
  }
}

// Usage
logSecurityEvent({
  event: 'LOGIN_FAILED',
  userId: email,
  ip: getClientIP(req),
  userAgent: req.headers.get('user-agent'),
  details: { reason: 'invalid_password', attempts: attemptCount },
  severity: attemptCount > 5 ? 'CRITICAL' : 'WARN',
});
```

---

### A10: Server-Side Request Forgery (SSRF)

**URL Validation:**
```typescript
import { URL } from 'url';

const BLOCKED_HOSTS = ['localhost', '127.0.0.1', '0.0.0.0', '169.254.169.254'];
const BLOCKED_PROTOCOLS = ['file:', 'ftp:', 'gopher:'];

function validateUrl(input: string): URL {
  const url = new URL(input);
  
  // Block dangerous protocols
  if (BLOCKED_PROTOCOLS.includes(url.protocol)) {
    throw new Error('Protocol not allowed');
  }
  
  // Block internal hosts
  if (BLOCKED_HOSTS.some(host => url.hostname.includes(host))) {
    throw new Error('Host not allowed');
  }
  
  // Block private IP ranges
  if (isPrivateIP(url.hostname)) {
    throw new Error('Private IPs not allowed');
  }
  
  return url;
}
```

---

## Quick Security Checklist

### Authentication
- [ ] Passwords hashed with bcrypt (cost ≥12)
- [ ] Session tokens are secure, HTTPOnly, SameSite
- [ ] JWT expiry is short (15 min)
- [ ] Refresh token rotation
- [ ] Account lockout after 5 failures
- [ ] Rate limiting on login

### Authorization
- [ ] Every route checks authentication
- [ ] Role checks on admin routes
- [ ] Resource ownership verified (IDOR prevention)
- [ ] No privilege escalation paths

### Input Validation
- [ ] All inputs validated server-side (Zod)
- [ ] File uploads validated (magic bytes, size)
- [ ] URLs validated against SSRF
- [ ] No SQL/command injection vectors

### Data Protection
- [ ] Sensitive data encrypted at rest
- [ ] HTTPS enforced (HSTS)
- [ ] No secrets in code
- [ ] PII not logged
- [ ] Proper data deletion

### Headers
- [ ] CSP configured
- [ ] X-Frame-Options: DENY
- [ ] X-Content-Type-Options: nosniff
- [ ] Referrer-Policy set

---

## CVSS Severity Matrix

| Score | Severity | SLA |
|-------|----------|-----|
| 9.0-10.0 | Critical | 4 hours |
| 7.0-8.9 | High | 24 hours |
| 4.0-6.9 | Medium | 1 week |
| 0.1-3.9 | Low | 1 month |
