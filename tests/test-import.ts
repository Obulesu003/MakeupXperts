// Test the bank statement import API
async function testImport() {
  // Simulate bank statement transactions that match the payout amounts
  const transactions = [
    { amount: 4000, reference: 'UTR123456789', description: 'NEFT to Meera Kapoor' },
    { amount: 6400, reference: 'UTR987654321', description: 'UPI Payment to Swathi' },
    { amount: 9600, reference: 'UTR555666777', description: 'IMPS to Deepa' },
    { amount: 9999, reference: 'UTR000111222', description: 'Random payment - no match' }
  ];

  console.log('📤 Testing bank statement import API...');
  console.log('Transactions to import:', transactions);

  try {
    const response = await fetch('http://localhost:3000/api/admin/payouts/import', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        // Note: This would need proper auth in production
      },
      body: JSON.stringify({ transactions, autoApply: false }) // Preview mode
    });

    const data = await response.json();
    console.log('\n📥 Import API Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error:', error);
  }
}

testImport();
