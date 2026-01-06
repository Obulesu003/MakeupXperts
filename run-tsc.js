
const { execSync } = require('child_process');
const fs = require('fs');

try {
  console.log('Running tsc...');
  execSync('npx tsc --noEmit', { stdio: 'inherit', encoding: 'utf-8' });
  console.log('No Type Errors Found!');
} catch (error) {
  // tsc exits 1 on error
  console.log('TSC Finished with errors.');
}
