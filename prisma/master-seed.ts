/**
 * Master Seed Script
 * Initializes all platform systems: achievements, marketplace, flash sales, campaigns, services
 * Run: npx tsx prisma/master-seed.ts
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// ============================================
// ACHIEVEMENTS
// ============================================
const ACHIEVEMENTS = [
  { name: "First Steps", description: "Complete your first booking", icon: "🎯", category: "MILESTONE", criteriaType: "BOOKINGS", criteriaThreshold: 1, pointsReward: 100 },
  { name: "Regular Customer", description: "Complete 5 bookings", icon: "⭐", category: "MILESTONE", criteriaType: "BOOKINGS", criteriaThreshold: 5, pointsReward: 250 },
  { name: "Loyal Customer", description: "Complete 10 bookings", icon: "🏅", category: "MILESTONE", criteriaType: "BOOKINGS", criteriaThreshold: 10, pointsReward: 500 },
  { name: "Beauty Enthusiast", description: "Complete 25 bookings", icon: "👑", category: "MILESTONE", criteriaType: "BOOKINGS", criteriaThreshold: 25, pointsReward: 1000 },
  { name: "First Spender", description: "Spend ₹5,000", icon: "💰", category: "SPENDING", criteriaType: "SPENDING", criteriaThreshold: 5000, pointsReward: 150 },
  { name: "Silver Spender", description: "Spend ₹25,000", icon: "💵", category: "SPENDING", criteriaType: "SPENDING", criteriaThreshold: 25000, pointsReward: 500 },
  { name: "Gold Spender", description: "Spend ₹50,000", icon: "💎", category: "SPENDING", criteriaType: "SPENDING", criteriaThreshold: 50000, pointsReward: 1000 },
  { name: "First Review", description: "Write your first review", icon: "✍️", category: "ENGAGEMENT", criteriaType: "REVIEWS", criteriaThreshold: 1, pointsReward: 50 },
  { name: "Review Master", description: "Write 10 reviews", icon: "📝", category: "ENGAGEMENT", criteriaType: "REVIEWS", criteriaThreshold: 10, pointsReward: 300 },
  { name: "First Referral", description: "Refer your first friend", icon: "🤝", category: "SOCIAL", criteriaType: "REFERRALS", criteriaThreshold: 1, pointsReward: 200 },
  { name: "Influencer", description: "Refer 5 friends", icon: "📢", category: "SOCIAL", criteriaType: "REFERRALS", criteriaThreshold: 5, pointsReward: 750 },
  { name: "Ambassador", description: "Refer 10 friends", icon: "🏆", category: "SOCIAL", criteriaType: "REFERRALS", criteriaThreshold: 10, pointsReward: 2000 },
];

// ============================================
// MARKETPLACE ITEMS
// ============================================
const MARKETPLACE_ITEMS = [
  { name: "₹100 Discount Voucher", description: "Get ₹100 off on your next booking", pointsCost: 100, cashValue: 100, itemType: "DISCOUNT_VOUCHER", itemDetails: JSON.stringify({ discountType: "FIXED", discountValue: 100, minOrder: 500 }), minTier: "BRONZE", expiryDays: 30 },
  { name: "₹250 Discount Voucher", description: "Get ₹250 off on your next booking", pointsCost: 225, cashValue: 250, itemType: "DISCOUNT_VOUCHER", itemDetails: JSON.stringify({ discountType: "FIXED", discountValue: 250, minOrder: 1000 }), minTier: "BRONZE", expiryDays: 30 },
  { name: "₹500 Discount Voucher", description: "Get ₹500 off on your next booking", pointsCost: 400, cashValue: 500, itemType: "DISCOUNT_VOUCHER", itemDetails: JSON.stringify({ discountType: "FIXED", discountValue: 500, minOrder: 2000 }), minTier: "SILVER", expiryDays: 45 },
  { name: "10% Off Voucher", description: "10% off your next booking (max ₹300)", pointsCost: 200, cashValue: 300, itemType: "DISCOUNT_VOUCHER", itemDetails: JSON.stringify({ discountType: "PERCENTAGE", discountValue: 10, maxDiscount: 300 }), minTier: "BRONZE", expiryDays: 30 },
  { name: "15% Off Voucher", description: "15% off your next booking (max ₹500)", pointsCost: 350, cashValue: 500, itemType: "DISCOUNT_VOUCHER", itemDetails: JSON.stringify({ discountType: "PERCENTAGE", discountValue: 15, maxDiscount: 500 }), minTier: "SILVER", expiryDays: 45 },
  { name: "Free Bridal Trial", description: "Complimentary bridal makeup trial session", pointsCost: 1500, cashValue: 3000, itemType: "FREE_SERVICE", itemDetails: JSON.stringify({ serviceType: "Bridal Trial" }), minTier: "GOLD", expiryDays: 60 },
  { name: "₹1000 Gift Card", description: "Gift card for friends and family", pointsCost: 1000, cashValue: 1000, itemType: "GIFT_CARD", itemDetails: JSON.stringify({ value: 1000 }), minTier: "SILVER", expiryDays: 180 },
  { name: "1-Month Gold Tier Upgrade", description: "Enjoy Gold tier benefits for 30 days", pointsCost: 2000, cashValue: 5000, itemType: "TIER_UPGRADE", itemDetails: JSON.stringify({ tier: "GOLD", duration: 30 }), minTier: "SILVER", expiryDays: 30 },
];

// ============================================
// SERVICES
// ============================================
const SERVICES = [
  { name: "Bridal Makeup", slug: "bridal-makeup", description: "Complete bridal makeup package for your special day", icon: "💍" },
  { name: "Party Makeup", slug: "party-makeup", description: "Glamorous makeup for parties and events", icon: "🎉" },
  { name: "HD Makeup", slug: "hd-makeup", description: "High-definition makeup for photography", icon: "📸" },
  { name: "Airbrush Makeup", slug: "airbrush-makeup", description: "Flawless airbrush makeup application", icon: "✨" },
  { name: "Engagement Makeup", slug: "engagement-makeup", description: "Perfect look for your engagement ceremony", icon: "💎" },
  { name: "Mehndi Ceremony", slug: "mehndi-ceremony", description: "Traditional mehndi ceremony look", icon: "🎨" },
  { name: "Reception Makeup", slug: "reception-makeup", description: "Stunning reception look", icon: "👗" },
  { name: "Guest Makeup", slug: "guest-makeup", description: "Beautiful makeup for wedding guests", icon: "🌸" },
];

// ============================================
// FLASH SALES
// ============================================
const now = new Date();
const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

const FLASH_SALES = [
  {
    name: "Weekend Special",
    description: "25% off on all services this weekend!",
    discountType: "PERCENTAGE",
    discountValue: 25,
    maxDiscount: 1500,
    minTier: "BRONZE",
    allowedTiers: JSON.stringify(["BRONZE", "SILVER", "GOLD", "PLATINUM", "VIP"]),
    totalSlots: 50,
    slotsPerCustomer: 2,
    startTime: now,
    endTime: tomorrow,
    isActive: true
  },
  {
    name: "VIP Exclusive",
    description: "Exclusive 30% off for Gold+ members",
    discountType: "PERCENTAGE",
    discountValue: 30,
    maxDiscount: 2500,
    minTier: "GOLD",
    allowedTiers: JSON.stringify(["GOLD", "PLATINUM", "VIP"]),
    totalSlots: 20,
    slotsPerCustomer: 1,
    startTime: tomorrow,
    endTime: nextWeek,
    isActive: true
  },
];

// ============================================
// SEASONAL CAMPAIGNS
// ============================================
const CAMPAIGNS = [
  { name: "Diwali Glow Special", description: "Celebrate the festival of lights with stunning makeup", campaignType: "FESTIVAL", occasion: "DIWALI", discountType: "PERCENTAGE", discountValue: 20, minBookingValue: 1500, targetTiers: JSON.stringify([]), targetServices: JSON.stringify([]), startDate: new Date("2026-10-20"), endDate: new Date("2026-11-05"), autoActivate: true, isActive: false },
  { name: "Wedding Season Bonanza", description: "Special rates for wedding season", campaignType: "WEDDING_SEASON", occasion: "WEDDING", discountType: "PERCENTAGE", discountValue: 15, minBookingValue: 5000, targetTiers: JSON.stringify(["GOLD", "PLATINUM", "VIP"]), targetServices: JSON.stringify(["Bridal Makeup", "Bridal Mehndi"]), startDate: new Date("2026-11-01"), endDate: new Date("2027-02-28"), autoActivate: true, isActive: false },
  { name: "Valentine's Day Romance", description: "Look your best this Valentine's Day", campaignType: "SPECIAL_EVENT", occasion: "VALENTINE", discountType: "FIXED_AMOUNT", discountValue: 500, minBookingValue: 1500, targetTiers: JSON.stringify([]), targetServices: JSON.stringify([]), startDate: new Date("2026-02-10"), endDate: new Date("2026-02-15"), autoActivate: true, isActive: false },
  { name: "Holi Color Fest", description: "Post-Holi glow up special", campaignType: "FESTIVAL", occasion: "HOLI", discountType: "PERCENTAGE", discountValue: 15, minBookingValue: 1000, targetTiers: JSON.stringify([]), targetServices: JSON.stringify(["Party Makeup"]), startDate: new Date("2026-03-10"), endDate: new Date("2026-03-20"), autoActivate: true, isActive: false },
  { name: "Christmas Beauty Bash", description: "Holiday season special offers", campaignType: "FESTIVAL", occasion: "CHRISTMAS", discountType: "PERCENTAGE", discountValue: 20, minBookingValue: 1500, targetTiers: JSON.stringify([]), targetServices: JSON.stringify(["Party Makeup"]), startDate: new Date("2026-12-20"), endDate: new Date("2026-12-31"), autoActivate: true, isActive: false },
  { name: "New Year Glam", description: "Ring in the new year looking fabulous", campaignType: "SPECIAL_EVENT", occasion: "NEW_YEAR", discountType: "PERCENTAGE", discountValue: 15, minBookingValue: 2000, targetTiers: JSON.stringify([]), targetServices: JSON.stringify([]), startDate: new Date("2026-12-28"), endDate: new Date("2027-01-02"), autoActivate: true, isActive: false },
];

// ============================================
// TEST USERS
// ============================================
async function createTestUsers() {
  const hashedPassword = await bcrypt.hash('Test@123', 10);

  // Admin user
  await prisma.user.upsert({
    where: { email: 'admin@makeupkxperts.com' },
    update: {},
    create: {
      email: 'admin@makeupkxperts.com',
      password: hashedPassword,
      name: 'Admin User',
      role: 'ADMIN',
      emailVerified: new Date(),
    }
  });

  // Test customers with different tiers
  const customers = [
    { email: 'bronze@test.com', name: 'Bronze Customer', tier: 'BRONZE', spent: 2000, bookings: 2 },
    { email: 'silver@test.com', name: 'Silver Customer', tier: 'SILVER', spent: 15000, bookings: 6 },
    { email: 'gold@test.com', name: 'Gold Customer', tier: 'GOLD', spent: 35000, bookings: 12 },
    { email: 'platinum@test.com', name: 'Platinum Customer', tier: 'PLATINUM', spent: 75000, bookings: 20 },
    { email: 'vip@test.com', name: 'VIP Customer', tier: 'VIP', spent: 150000, bookings: 35, points: 5000 },
  ];

  for (const c of customers) {
    await prisma.user.upsert({
      where: { email: c.email },
      update: {},
      create: {
        email: c.email,
        password: hashedPassword,
        name: c.name,
        role: 'CUSTOMER',
        emailVerified: new Date(),
        customerTier: c.tier,
        totalSpent: c.spent,
        totalBookings: c.bookings,
        loyaltyPointsBalance: c.points || Math.floor(c.spent / 10),
        reputationScore: 100,
      }
    });
  }

  console.log('✓ Test users created');
}

// ============================================
// MAIN SEED FUNCTION
// ============================================
async function main() {
  console.log('🌱 Starting Master Seed...\n');

  // 1. Achievements
  console.log('📌 Seeding achievements...');
  for (const a of ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { name: a.name },
      update: a,
      create: a
    });
  }
  console.log(`✓ ${ACHIEVEMENTS.length} achievements seeded`);

  // 2. Marketplace Items
  console.log('🛍️ Seeding marketplace items...');
  for (const item of MARKETPLACE_ITEMS) {
    const existing = await prisma.marketplaceItem.findFirst({ where: { name: item.name } });
    if (!existing) {
      await prisma.marketplaceItem.create({ data: item });
    }
  }
  console.log(`✓ ${MARKETPLACE_ITEMS.length} marketplace items seeded`);

  // 3. Services
  console.log('💅 Seeding services...');
  for (const s of SERVICES) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: s,
      create: s
    });
  }
  console.log(`✓ ${SERVICES.length} services seeded`);

  // 4. Flash Sales
  console.log('⚡ Seeding flash sales...');
  for (const sale of FLASH_SALES) {
    const existing = await prisma.flashSale.findFirst({ where: { name: sale.name } });
    if (!existing) {
      await prisma.flashSale.create({ data: sale });
    }
  }
  console.log(`✓ ${FLASH_SALES.length} flash sales seeded`);

  // 5. Campaigns
  console.log('🎄 Seeding seasonal campaigns...');
  for (const c of CAMPAIGNS) {
    const existing = await prisma.seasonalCampaign.findFirst({ where: { name: c.name } });
    if (!existing) {
      await prisma.seasonalCampaign.create({ data: c });
    }
  }
  console.log(`✓ ${CAMPAIGNS.length} seasonal campaigns seeded`);

  // 6. Test Users
  console.log('👥 Creating test users...');
  await createTestUsers();

  console.log('\n✅ Master Seed Complete!');
  console.log('\nTest Credentials:');
  console.log('  Admin: admin@makeupkxperts.com / Test@123');
  console.log('  VIP Customer: vip@test.com / Test@123');
  console.log('  Gold Customer: gold@test.com / Test@123');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
