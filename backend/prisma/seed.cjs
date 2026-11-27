const { PrismaClient } = require('@prisma/client');
const argon2 = require('argon2');

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_PASSWORD) {
    throw new Error('ADMIN_PASSWORD is required in production (the built-in default is public).');
  }
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@yassinechouraichi.com';
  const defaultPassword = process.env.ADMIN_PASSWORD || 'AdminSecure2026!';

  console.log(`Hashing password for ${adminEmail}...`);
  const passwordHash = await argon2.hash(defaultPassword, {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3
  });

  const admin = await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash,
      fullName: 'Yassine CHOURAICHI',
      role: 'ADMIN'
    },
    create: {
      email: adminEmail,
      passwordHash,
      fullName: 'Yassine CHOURAICHI',
      role: 'ADMIN'
    }
  });

  console.log('✓ Admin user successfully seeded/updated:', admin.email);
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
