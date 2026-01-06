import { prisma } from '../src/lib/prisma';

async function checkPayouts() {
  const payouts = await prisma.payout.findMany({
    include: {
      artist: {
        select: { 
          fullName: true,
          bankDetails: true
        }
      }
    }
  });

  console.log('\n📊 PAYOUT DATA:');
  console.log('Total payouts:', payouts.length);
  
  payouts.forEach((p, i) => {
    console.log(`\n${i + 1}. ${p.artist.fullName}`);
    console.log(`   Amount: ₹${p.amount}`);
    console.log(`   Status: ${p.status}`);
    console.log(`   Bank: ${p.artist.bankDetails?.bankName || 'No bank details'}`);
    console.log(`   Account: ${p.artist.bankDetails?.accountNumber || 'N/A'}`);
  });
}

checkPayouts()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
