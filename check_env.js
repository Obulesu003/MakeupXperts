const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env.local');

try {
  if (fs.existsSync(envPath)) {
    console.log("Reading .env.local from disk...");
    const content = fs.readFileSync(envPath, 'utf8');
    console.log("--- START FILE ---");
    console.log(content);
    console.log("--- END FILE ---");
  } else {
    console.log("File not found!");
  }
} catch (e) {
  console.error(e);
}
