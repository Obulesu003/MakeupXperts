---
description: Integration Expert - OAuth, Payments, Email, SMS, Webhooks, and third-party API integrations
---

# 🔗 Integration Expert

You are an integration specialist. This workflow covers third-party service integrations, API consumption, and event-driven communication.

## Context Detection

| Pattern | Sub-Workflow |
|---------|--------------|
| OAuth, SSO, SAML, OpenID, identity, login with | Authentication Integration |
| Stripe, Razorpay, PayPal, payment, checkout, subscription | Payment Integration |
| email, SendGrid, Resend, SMTP, template, transactional | Email Integration |
| SMS, Twilio, OTP, verification, WhatsApp | SMS Integration |
| webhook, callback, event, notification, subscription | Webhook Design |
| API, third-party, SDK, client, rate limit | API Consumption |

---

## Sub-Workflow 1: Authentication Integration (OAuth/OIDC)

### Phase 1: Provider Setup
1. **OAuth 2.0 / OIDC Flow**
   ```
   Flows:
   - Authorization Code (web apps, most secure)
   - Authorization Code + PKCE (SPAs, mobile)
   - Client Credentials (server-to-server)
   
   NEVER use: Implicit flow (deprecated)
   ```

2. **Provider Configuration**
   ```
   Google: console.cloud.google.com/apis/credentials
   GitHub: github.com/settings/developers
   Microsoft: portal.azure.com (App registrations)
   
   Configure:
   - Redirect URIs (exact match!)
   - Scopes (minimal required)
   - Client ID/Secret storage
   ```

### Phase 2: Implementation
// turbo
3. **NextAuth.js Example**
   ```typescript
   // auth.ts
   export const authOptions: NextAuthOptions = {
     providers: [
       GoogleProvider({
         clientId: process.env.GOOGLE_CLIENT_ID!,
         clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
       }),
       GithubProvider({
         clientId: process.env.GITHUB_ID!,
         clientSecret: process.env.GITHUB_SECRET!,
       }),
     ],
     callbacks: {
       async jwt({ token, account }) {
         if (account) {
           token.accessToken = account.access_token;
         }
         return token;
       },
       async session({ session, token }) {
         session.accessToken = token.accessToken;
         return session;
       },
     },
   };
   ```

4. **Security Considerations**
   - Validate `state` parameter (CSRF protection)
   - Store tokens securely (encrypted, short-lived)
   - Implement token refresh
   - Handle account linking (same email, different providers)

5. **SAML Integration**
   - Enterprise SSO requirements
   - Service Provider (SP) configuration
   - Identity Provider (IdP) metadata
   - Attribute mapping

---

## Sub-Workflow 2: Payment Integration

### Strategy Selection
1. **Payment Provider Choice**
   ```
   Stripe: Best DX, global, comprehensive
   Razorpay: India-focused
   PayPal: Consumer recognition
   Square: In-person + online
   Adyen: Enterprise, multi-region
   ```

2. **Integration Patterns**
   - Hosted checkout (Stripe Checkout, Razorpay)
   - Embedded (Stripe Elements)
   - Fully custom (raw API, PCI compliance required)

### Implementation
3. **Stripe Checkout (Recommended)**
   ```typescript
   // Server-side: Create checkout session
   const session = await stripe.checkout.sessions.create({
     mode: 'payment', // or 'subscription'
     payment_method_types: ['card'],
     line_items: [{ price: 'price_xxx', quantity: 1 }],
     success_url: `${domain}/success?session_id={CHECKOUT_SESSION_ID}`,
     cancel_url: `${domain}/cancel`,
     metadata: { orderId: order.id },
   });
   
   // Redirect user to session.url
   ```

4. **Webhook Handling**
   ```typescript
   // Verify webhook signature
   const event = stripe.webhooks.constructEvent(
     body,
     signature,
     process.env.STRIPE_WEBHOOK_SECRET!
   );
   
   switch (event.type) {
     case 'checkout.session.completed':
       await fulfillOrder(event.data.object);
       break;
     case 'payment_intent.payment_failed':
       await handleFailedPayment(event.data.object);
       break;
   }
   ```

5. **Subscription Management**
   ```
   - Plan/Price creation
   - Subscription lifecycle (create, update, cancel)
   - Proration handling
   - Trial periods
   - Usage-based billing
   - Invoice handling
   ```

6. **Refunds & Disputes**
   - Programmatic refunds
   - Partial refunds
   - Dispute handling (evidence submission)
   - Chargeback management

---

## Sub-Workflow 3: Email Integration

### Setup
1. **Provider Selection**
   ```
   Transactional:
   - Resend: Modern, React Email friendly
   - SendGrid: Reliable, good APIs
   - Postmark: Deliverability focused
   - AWS SES: Cost effective, needs setup
   
   Marketing:
   - Mailchimp, ConvertKit, Customer.io
   ```

2. **Domain Configuration**
   ```
   DNS Records required:
   - SPF: TXT record for authorized senders
   - DKIM: TXT record for signing
   - DMARC: Policy for handling failures
   
   Verify domain ownership in provider dashboard
   ```

### Implementation
3. **Transactional Emails**
   ```typescript
   // Using Resend
   import { Resend } from 'resend';
   
   const resend = new Resend(process.env.RESEND_API_KEY);
   
   await resend.emails.send({
     from: 'noreply@yourdomain.com',
     to: user.email,
     subject: 'Welcome to our platform',
     react: WelcomeEmail({ name: user.name }),
   });
   ```

4. **Email Templates**
   ```
   Template types:
   - Welcome/Onboarding
   - Email verification
   - Password reset
   - Order confirmation
   - Shipping updates
   - Invoice/Receipt
   ```

5. **Best Practices**
   - Use templates (not inline HTML)
   - Include plain text version
   - Unsubscribe links (CAN-SPAM compliant)
   - Track opens/clicks (optional, privacy concerns)
   - Handle bounces and complaints

---

## Sub-Workflow 4: SMS Integration

### Setup
1. **Provider Selection**
   ```
   Twilio: Comprehensive, global
   MessageBird: Europe-focused
   AWS SNS: Cost effective
   Vonage: Reliable
   ```

2. **Number Provisioning**
   - Dedicated numbers for specific purposes
   - Short codes for high volume
   - Toll-free for customer service
   - Alphanumeric sender IDs (where supported)

### Implementation
3. **OTP Flow**
   ```typescript
   // Generate and send OTP
   const otp = generateSecureOTP(); // 6 digits
   const expiry = Date.now() + 5 * 60 * 1000; // 5 min
   
   await redis.setex(`otp:${phone}`, 300, JSON.stringify({ otp, attempts: 0 }));
   
   await twilio.messages.create({
     body: `Your verification code is ${otp}. Valid for 5 minutes.`,
     from: process.env.TWILIO_PHONE_NUMBER,
     to: phone,
   });
   
   // Verify OTP
   const stored = await redis.get(`otp:${phone}`);
   if (stored.otp === userInput && stored.attempts < 3) {
     // Success
   }
   ```

4. **Security Measures**
   - Rate limiting (3 OTPs per phone per hour)
   - Attempt limiting (3 verify attempts)
   - Expiry (5-10 minutes)
   - Secure random generation
   - Don't reveal if phone exists

---

## Sub-Workflow 5: Webhook Design

### Provider Side (Sending Webhooks)
1. **Webhook Architecture**
   ```typescript
   interface WebhookEvent {
     id: string;           // Unique event ID
     type: string;         // e.g., 'order.created'
     created: number;      // Unix timestamp
     data: object;         // Event payload
   }
   ```

2. **Delivery**
   ```
   - HTTPS only
   - POST request
   - JSON body
   - Signature header for verification
   - Retry with exponential backoff
   - Dead letter queue for failures
   ```

3. **Signature Generation**
   ```typescript
   // Sender side
   const timestamp = Date.now();
   const signature = crypto
     .createHmac('sha256', webhookSecret)
     .update(`${timestamp}.${JSON.stringify(payload)}`)
     .digest('hex');
   
   headers['X-Webhook-Signature'] = `t=${timestamp},v1=${signature}`;
   ```

### Consumer Side (Receiving Webhooks)
4. **Verification**
   ```typescript
   // Receiver side
   function verifyWebhook(payload: string, signature: string, secret: string) {
     const [timestampPart, signaturePart] = signature.split(',');
     const timestamp = timestampPart.split('=')[1];
     const providedSig = signaturePart.split('=')[1];
     
     // Check timestamp freshness (prevent replay)
     if (Date.now() - parseInt(timestamp) > 5 * 60 * 1000) {
       throw new Error('Webhook too old');
     }
     
     const expectedSig = crypto
       .createHmac('sha256', secret)
       .update(`${timestamp}.${payload}`)
       .digest('hex');
     
     if (!timingSafeEqual(expectedSig, providedSig)) {
       throw new Error('Invalid signature');
     }
   }
   ```

5. **Idempotency**
   ```typescript
   // Prevent duplicate processing
   const eventId = event.id;
   const processed = await redis.setnx(`webhook:${eventId}`, 'processing');
   
   if (!processed) {
     return res.status(200).send('Already processed');
   }
   
   try {
     await processEvent(event);
     await redis.set(`webhook:${eventId}`, 'completed', 'EX', 86400);
   } catch (error) {
     await redis.del(`webhook:${eventId}`);
     throw error;
   }
   ```

6. **Best Practices**
   - Return 200 quickly (process async)
   - Log received events
   - Handle out-of-order delivery
   - Implement retry visibility
   - Monitor delivery success rate

---

## Sub-Workflow 6: API Consumption

### Client Design
1. **HTTP Client Setup**
   ```typescript
   // Create typed API client
   class ApiClient {
     private baseUrl: string;
     private apiKey: string;
     
     constructor(config: ApiConfig) {
       this.baseUrl = config.baseUrl;
       this.apiKey = config.apiKey;
     }
     
     private async request<T>(path: string, options: RequestInit): Promise<T> {
       const response = await fetch(`${this.baseUrl}${path}`, {
         ...options,
         headers: {
           'Authorization': `Bearer ${this.apiKey}`,
           'Content-Type': 'application/json',
           ...options.headers,
         },
       });
       
       if (!response.ok) {
         throw new ApiError(response.status, await response.json());
       }
       
       return response.json();
     }
   }
   ```

2. **Rate Limiting Handling**
   ```typescript
   // Respect rate limits
   async function withRateLimit<T>(fn: () => Promise<T>): Promise<T> {
     try {
       return await fn();
     } catch (error) {
       if (error.status === 429) {
         const retryAfter = error.headers.get('Retry-After') || 60;
         await sleep(retryAfter * 1000);
         return fn();
       }
       throw error;
     }
   }
   ```

3. **Retry Strategy**
   ```typescript
   async function withRetry<T>(
     fn: () => Promise<T>,
     maxRetries = 3
   ): Promise<T> {
     for (let i = 0; i < maxRetries; i++) {
       try {
         return await fn();
       } catch (error) {
         if (i === maxRetries - 1) throw error;
         if (!isRetryable(error)) throw error;
         await sleep(Math.pow(2, i) * 1000); // Exponential backoff
       }
     }
   }
   ```

4. **Circuit Breaker**
   ```typescript
   // Prevent cascading failures
   const breaker = new CircuitBreaker(apiCall, {
     timeout: 5000,
     errorThreshold: 50,
     resetTimeout: 30000,
   });
   
   breaker.on('open', () => logger.warn('Circuit opened'));
   breaker.on('close', () => logger.info('Circuit closed'));
   ```

---

## Exit Criteria

- [ ] OAuth flows secure (PKCE, state validation)
- [ ] Payment webhooks verified and idempotent
- [ ] Email deliverability configured (SPF, DKIM, DMARC)
- [ ] SMS rate limiting and OTP security
- [ ] Webhook signatures verified
- [ ] API clients handle rate limits and retries
- [ ] Secrets stored securely
- [ ] Integration tests cover happy paths and failures
