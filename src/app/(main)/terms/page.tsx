export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 prose">
      <h1>Terms of Service</h1>
      <p>Last updated: {new Date().toLocaleDateString()}</p>

      <h2>1. Introduction</h2>
      <p>
        Welcome to Makeup Xperts (&quot;Company&quot;, &quot;we&quot;, &quot;our&quot;, &quot;us&quot;). These Terms of
        Service (&quot;Terms&quot;) govern your use of our website and services.
      </p>

      <h2>2. Booking & Payments</h2>
      <ul>
        <li>
          A booking is confirmed only after the payment of the advance amount.
        </li>
        <li>
          Cancellations made 7 days prior to the event are eligible for a 50%
          refund.
        </li>
        <li>Cancellations within 7 days are non-refundable.</li>
      </ul>

      <h2>3. User Responsibilities</h2>
      <p>
        You agree not to use the platform for any illegal activities or to
        harass artists/customers.
      </p>

      <h2>4. Limitation of Liability</h2>
      <p>
        We are a marketplace connecting users with artists. We are not liable
        for the quality of service provided by the artist, though we facilitate
        dispute resolution.
      </p>

      <h2>5. Contact Us</h2>
      <p>
        If you have any questions, please contact us at
        support@makeupkxperts.com.
      </p>
    </div>
  );
}
