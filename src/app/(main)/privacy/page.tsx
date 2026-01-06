export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 prose">
      <h1>Privacy Policy</h1>
      <p>Last updated: {new Date().toLocaleDateString()}</p>

      <h2>1. Information We Collect</h2>
      <p>
        We collect information you provide directly to us, such as name, email,
        phone number, and location data when you book a service.
      </p>

      <h2>2. How We Use Your Information</h2>
      <ul>
        <li>To facilitate bookings and payments.</li>
        <li>To verify your identity and prevent fraud.</li>
        <li>
          To send transaction updates and promotional offers (opt-out
          available).
        </li>
      </ul>

      <h2>3. Data Security</h2>
      <p>
        We implement appropriate technical measures to protect your personal
        data. Payment data is handled by secure third-party gateways (Razorpay).
      </p>

      <h2>4. Data Sharing</h2>
      <p>
        We share necessary details (Name, Address, Phone) with the
        Artist/Customer only after a booking is confirmed.
      </p>
    </div>
  );
}
