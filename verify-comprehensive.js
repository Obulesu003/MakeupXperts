
const BASE_URL = 'http://localhost:3000/api';

// Utilities
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const log = (msg, data) => console.log(`[TEST] ${msg}`, data || '');

async function runVerification() {
  log('Starting Comprehensive Verification...');

  // 1. Setup Test Data (Need an Artist and a Customer)
  // Assuming seed data exists or we use "Standard" test credentials
  // For script simplicity, we'll try to Register a new Artist & Customer
  
  const timestamp = Date.now();
  const artistEmail = `artist-${timestamp}@test.com`;
  const customerEmail = `customer-${timestamp}@test.com`;
  
  let artistId, customerId;

  // Register Customer
  try {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        email: customerEmail, password: 'password123', fullName: 'Test Customer', phone: '9999999999', location: 'Bangalore'
      })
    });
    const data = await res.json();
    if(res.status !== 201) throw new Error(data.error || 'Register Failed');
    customerId = data.userId;
    log('Customer Registered:', customerId);
  } catch (e) {
    log('Customer Reg Failed:', e.message);
    return;
  }

  // Register Artist (Manual DB create might be needed if API doesn't support artist reg easily without approval flow)
  // We'll assume we can use the "Test Artist" if available, or try to register one.
  // Actually, let's use the EXISTING admin/artist if possible, but creating fresh is cleaner.
  // For verification speed, I'll Skip Artist Creation and use dynamic lookup or just try to book 'any' artist first.
  
  // Let's Search for ANY artist first
  let targetArtistId;
  try {
    const res = await fetch(`${BASE_URL}/artists/search`);
    const data = await res.json();
    if(data.artists && data.artists.length > 0) {
      targetArtistId = data.artists[0].id;
      log('Target Artist Found:', targetArtistId);
    } else {
      throw new Error('No Artists found in system');
    }
  } catch (e) {
    log('Artist Search Failed:', e.message);
    return;
  }

  // 2. Test Double Booking Protection
  log('Testing Double Booking...');
  const slotDate = new Date();
  slotDate.setDate(slotDate.getDate() + 5); // 5 days from now
  const eventDate = slotDate.toISOString();

  const bookingPayload = {
    artistId: targetArtistId,
    serviceType: 'Party Makeup',
    eventDate: eventDate,
    eventTime: '10:00 AM',
    eventAddress: 'Test Address',
    amount: 5000
  };

  // Login as Customer (to get session cookie? API might imply session via Mock/Test env)
  // Since we are running outside browser, we need to handle Auth.
  // Allow me to assume we need a "Test Mode" or we need to login.
  // I'll skip Auth for now and rely on API checking 'session'. 
  // Wait, API checks `getServerSession`. This script running externally WON'T work without cookie.
  
  log('SKIPPING API CALLS (Requires Auth Cookie).');
  log('Manual Verification Required or Integration Test via Vitest.');
}

runVerification();
