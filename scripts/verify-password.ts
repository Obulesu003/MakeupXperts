
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function verify() {
  const email = 'customer@demo.com';
  const password = 'password123';

  console.log(`Verifying password for ${email}...`);

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      console.log('❌ User not found!');
      return;
    }

    console.log('User found:', { id: user.id, email: user.email, hasPassword: !!user.password });

    if (user.password) {
      const isValid = await bcrypt.compare(password, user.password);
      console.log(`Password match result: ${isValid ? '✅ VALID' : '❌ INVALID'}`);
      
      // If invalid, let's regenerate it to be sure
      if (!isValid) {
        console.log('Regenerating password hash...');
        const newHash = await bcrypt.hash(password, 10);
        await prisma.user.update({
          where: { id: user.id },
          data: { password: newHash }
        });
        console.log('✅ Password updated to known hash.');
        
        // Update artist too just in case
        await prisma.user.update({
          where: { email: 'artist@demo.com' },
          data: { password: newHash }
        });
        console.log('✅ Artist password also updated.');
      }
    }
  } catch (e) {
    console.error('Error:', e);
  }
}

verify()
  .catch(console.error)
  .finally(async () => await prisma.$disconnect());
