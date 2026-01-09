const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

console.log("--- ENV FILE DEBUG ---");

// Check file existence
const envPath = path.resolve(process.cwd(), '.env.local');
if (fs.existsSync(envPath)) {
    console.log("✅ .env.local found at:", envPath);
    
    // Read raw content
    const rawContent = fs.readFileSync(envPath, 'utf8');
    console.log("Raw content length:", rawContent.length);
    
    // Parse using dotenv
    const parsed = dotenv.parse(rawContent);
    const connStr = parsed.AZURE_STORAGE_CONNECTION_STRING;
    
    if (connStr) {
        console.log("✅ AZURE_STORAGE_CONNECTION_STRING found.");
        console.log("Value snippet:", connStr.substring(0, 30) + "..." + connStr.substring(connStr.length - 10));
        
        // Validation check
        if (connStr.includes("AccountKey=")) {
            console.log("✅ Format looks correct (contains AccountKey).");
        } else {
            console.error("❌ Format invalid: Missing 'AccountKey='");
        }
    } else {
        console.error("❌ AZURE_STORAGE_CONNECTION_STRING MISSING in parsed output.");
    }
} else {
    console.error("❌ .env.local NOT FOUND");
}
