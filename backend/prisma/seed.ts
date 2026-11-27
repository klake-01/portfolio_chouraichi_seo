import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
  const defaultPassword = process.env.ADMIN_PASSWORD;
  if (!defaultPassword) throw new Error('ADMIN_PASSWORD is required to seed the admin account');

  const existingAdmin = await prisma.adminUser.findUnique({
    where: { email: adminEmail }
  });

  if (!existingAdmin) {
    const passwordHash = await argon2.hash(defaultPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3
    });

    await prisma.adminUser.create({
      data: {
        email: adminEmail,
        passwordHash,
        fullName: 'Yassine CHOURAICHI',
        role: 'ADMIN'
      }
    });

    console.log(`✓ Admin user seeded successfully: ${adminEmail}`);
  } else {
    console.log(`ℹ Admin user already exists: ${adminEmail}`);
  }
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
