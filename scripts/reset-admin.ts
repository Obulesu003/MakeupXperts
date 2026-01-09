
const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function resetAdmin() {
  const email = process.env.ADMIN_EMAIL || "admin@MakeupXpert.com";
  const password = process.env.ADMIN_PASSWORD || "AdminPassword@123";
  const hashedPassword = await bcrypt.hash(password, 10);

  console.log(`Resetting admin user: ${email}...`);

  try {
    const user = await prisma.user.upsert({
      where: { email },
      update: {
        password: hashedPassword,
        role: "ADMIN",
        failedLoginAttempts: 0,
        lockedUntil: null,
        name: "Super Admin",
        isProfileComplete: true,
      },
      create: {
        email,
        password: hashedPassword,
        role: "ADMIN",
        name: "Super Admin",
        failedLoginAttempts: 0,
        lockedUntil: null,
        isProfileComplete: true,
      },
    });

    console.log("Admin user reset successfully!");
    console.log("Email:", email);
    console.log("Password:", password);
  } catch (error) {
    console.error("Error resetting admin:", error);
  } finally {
    await prisma.$disconnect();
  }
}

resetAdmin();
