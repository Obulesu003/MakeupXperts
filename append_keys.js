const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env.local');

const keysToAdd = `
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_S0HPU9MO3WtI6q
RAZORPAY_KEY_SECRET=Qa5di4HPFIaitu6ycjiR2A1c
RAZORPAY_WEBHOOK_SECRET=_k2si_bHaC6BBam
`;

try {
  let content = "";
  if (fs.existsSync(envPath)) {
    content = fs.readFileSync(envPath, 'utf8');
  }
  
  // Ensure newline at end
  if (content && !content.endsWith('\n')) {
    content += '\n';
  }

  // Check if already exists (rudimentary check)
  if (!content.includes('NEXT_PUBLIC_RAZORPAY_KEY_ID')) {
      content += keysToAdd;
      fs.writeFileSync(envPath, content, 'utf8');
      console.log("SUCCESS: Keys appended to .env.local");
  } else {
      console.log("INFO: Keys seem to be already present.");
  }
} catch (e) {
  console.error("ERROR:", e);
}
