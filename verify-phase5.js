
// Phase 5 Test Script
// Run via `node verify-phase5.js`

const BASE_URL = 'http://localhost:3000/api';

async function testRegistrationSecurity() {
  console.log('Testing Registration Security...');
  try {
    const res = await fetch(`${BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: `hacker-${Date.now()}@example.com`,
        password: 'password123',
        fullName: 'Hacker',
        role: 'ADMIN' // Trying to hack
      })
    });
    const data = await res.json();
    console.log('Registration Response:', res.status, data);
    if(res.status === 201) {
        console.log('User created. CHECK DATABASE IF ROLE IS "CUSTOMER" NOT "ADMIN"!');
    }
  } catch (e) { console.error('Reg Test Failed', e.message); }
}

testRegistrationSecurity();
