import { PrismaClient } from "@prisma/client";
import { randomBytes } from "crypto";

const prisma = new PrismaClient();

async function seedPayoutTestData() {
  console.log("🌱 Seeding payout test data...");

  // 1. Find or create a test artist user
  let artistUser = await prisma.user.findFirst({
    where: { role: "ARTIST" },
    include: { artist: true },
  });

  if (!artistUser) {
    console.log("Creating test artist user...");
    artistUser = await prisma.user.create({
      data: {
        email: "testartist@example.com",
        name: "Test Artist",
        role: "ARTIST",
        password: "$2b$10$test", // Not a real password hash
      },
      include: { artist: true },
    });
  }

  // 2. Create artist profile if not exists
  let artist = artistUser.artist;
  if (!artist) {
    console.log("Creating artist profile...");
    artist = await prisma.artist.create({
      data: {
        userId: artistUser.id,
        fullName: "Test Artist Name",
        phone: "9876543210",
        address: "123 Test Street",
        city: "Bangalore",
        area: "Koramangala",
        experience: 5,
        expertise: "BOTH",
        walletBalance: 15000, // ₹15,000 in wallet
        status: "APPROVED",
      },
    });
  } else if (Number(artist.walletBalance) < 5000) {
    // Ensure sufficient wallet balance
    artist = await prisma.artist.update({
      where: { id: artist.id },
      data: { walletBalance: 15000 },
    });
  }

  console.log(`✓ Artist: ${artist.fullName} (Wallet: ₹${Number(artist.walletBalance)})`);

  // 3. Create or verify bank details
  let bankDetails = await prisma.artistBankDetails.findUnique({
    where: { artistId: artist.id },
  });

  if (!bankDetails) {
    console.log("Creating bank details...");
    bankDetails = await prisma.artistBankDetails.create({
      data: {
        artistId: artist.id,
        accountHolderName: "Test Artist Name",
        accountNumber: "1234567890123456",
        bankName: "Test Bank",
        ifscCode: "TEST0001234",
        branchName: "Main Branch",
        upiId: "testartist@upi",
        isVerified: true,
      },
    });
  } else if (!bankDetails.isVerified) {
    bankDetails = await prisma.artistBankDetails.update({
      where: { id: bankDetails.id },
      data: { isVerified: true },
    });
  }

  console.log(`✓ Bank Details: ${bankDetails.accountNumber} (Verified: ${bankDetails.isVerified})`);

  // 4. Create a pending emergency payout request
  const approvalToken = randomBytes(32).toString("hex");
  
  // Delete any existing pending payouts for clean test
  await prisma.payout.deleteMany({
    where: { artistId: artist.id, status: "PENDING" },
  });

  const payout = await prisma.payout.create({
    data: {
      artistId: artist.id,
      amount: 5000,
      status: "PENDING",
      payoutType: "EMERGENCY",
      isEmergency: true,
      urgencyReason: "Medical emergency - need funds urgently for hospital bills",
      approvalToken,
      requestedAt: new Date(),
    },
  });

  console.log(`✓ Emergency Payout Request: ₹${payout.amount}`);

  // 5. Print approval links
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const approveLink = `${baseUrl}/api/admin/payouts/approve?token=${approvalToken}&action=approve`;
  const rejectLink = `${baseUrl}/api/admin/payouts/approve?token=${approvalToken}&action=reject`;

  console.log("\n========================================");
  console.log("🔗 APPROVAL LINKS (copy to browser):");
  console.log("========================================");
  console.log("\n✅ APPROVE:");
  console.log(approveLink);
  console.log("\n❌ REJECT:");
  console.log(rejectLink);
  console.log("\n========================================");
  console.log("📊 Test Data Summary:");
  console.log(`   Artist: ${artist.fullName}`);
  console.log(`   Wallet Before: ₹${Number(artist.walletBalance)}`);
  console.log(`   Payout Amount: ₹${Number(payout.amount)}`);
  console.log(`   Expected After Approval: ₹${Number(artist.walletBalance) - Number(payout.amount)}`);
  console.log("========================================\n");

  await prisma.$disconnect();
}

seedPayoutTestData()
  .catch((e) => {
    console.error("Error seeding payout data:", e);
    process.exit(1);
  });
