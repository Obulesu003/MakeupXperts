import { prisma } from '../src/lib/prisma';

// Simulate what the bank statement import API does
async function testImportLogic() {
  console.log('🔍 Testing bank statement import matching logic...\n');

  // Simulated bank transactions from statement
  const transactions = [
    { amount: 4000, reference: 'UTR123456789', description: 'NEFT to Meera' },
    { amount: 6400, reference: 'UTR987654321', description: 'UPI to Swathi' },
    { amount: 9600, reference: 'UTR555666777', description: 'IMPS to Deepa' },
    { amount: 9999, reference: 'UTR000111222', description: 'Random - no match' }
  ];

  // Get all pending payouts
  const pendingPayouts = await prisma.payout.findMany({
    where: { status: { in: ['PENDING', 'PROCESSING'] } },
    include: { artist: { select: { fullName: true } } }
  });

  console.log('📋 Pending Payouts in DB:');
  pendingPayouts.forEach(p => console.log(`  - ${p.artist.fullName}: ₹${p.amount}`));
  console.log('');

  const matches: any[] = [];
  const unmatched: any[] = [];

  for (const txn of transactions) {
    // Find matches by amount (within ₹1 tolerance)
    const found = pendingPayouts.filter(p => Math.abs(Number(p.amount) - txn.amount) < 1);

    if (found.length === 1) {
      matches.push({ transaction: txn, payout: found[0], confidence: 'HIGH' });
    } else if (found.length > 1) {
      matches.push({ transaction: txn, possiblePayouts: found, confidence: 'LOW' });
    } else {
      unmatched.push(txn);
    }
  }

  console.log('📊 MATCHING RESULTS:');
  console.log(`✅ High Confidence Matches: ${matches.filter(m => m.confidence === 'HIGH').length}`);
  matches.filter(m => m.confidence === 'HIGH').forEach(m => {
    console.log(`   ₹${m.transaction.amount} (${m.transaction.reference}) → ${m.payout.artist.fullName}`);
  });

  console.log(`⚠️  Low Confidence (multiple matches): ${matches.filter(m => m.confidence === 'LOW').length}`);
  console.log(`❌ Unmatched: ${unmatched.length}`);
  unmatched.forEach(u => console.log(`   ₹${u.amount} - ${u.description}`));

  // NOW AUTO-APPLY the high confidence matches
  console.log('\n🔄 Auto-applying HIGH confidence matches...');
  
  for (const match of matches.filter(m => m.confidence === 'HIGH')) {
    await prisma.payout.update({
      where: { id: match.payout.id },
      data: {
        status: 'COMPLETED',
        transactionId: match.transaction.reference,
        processedAt: new Date(),
        notes: `Auto-matched from bank statement: ${match.transaction.description}`
      }
    });
    console.log(`✓ Updated ${match.payout.artist.fullName} → COMPLETED (${match.transaction.reference})`);
  }

  console.log('\n✅ Done! Check the database for updated payouts.');
}

testImportLogic()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
