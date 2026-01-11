import prisma from './src/lib/prisma.js';
import bcrypt from 'bcrypt';

async function main() {
  console.log('🌱 Seeding database...');

  // Create test users with organizations
  const users = [
    {
      email: 'user1@test.com',
      name: 'Test User 1',
      password: 'password123',
    },
    {
      email: 'user2@test.com',
      name: 'Test User 2',
      password: 'password123',
    },
  ];

  for (const userData of users) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email: userData.email },
    });

    if (existingUser) {
      console.log(`✓ User ${userData.email} already exists`);
      continue;
    }

    // Create user
    const hashedPassword = await bcrypt.hash(userData.password, 10);
    
    const user = await prisma.user.create({
      data: {
        email: userData.email,
        name: userData.name,
        emailVerified: true,
      },
    });

    // Create account for password authentication
    await prisma.account.create({
      data: {
        userId: user.id,
        accountId: user.id,
        providerId: 'credential',
        password: hashedPassword,
      },
    });

    // Create organization
    const org = await prisma.organization.create({
      data: {
        name: `${userData.name}'s Organization`,
        members: {
          create: {
            userId: user.id,
            role: 'owner',
          },
        },
      },
    });

    console.log(`✓ Created user ${userData.email} with organization ${org.name}`);

    // Create sample transactions for user1
    if (userData.email === 'user1@test.com') {
      await prisma.transaction.createMany({
        data: [
          {
            userId: user.id,
            organizationId: org.id,
            date: new Date('2025-12-11'),
            description: 'STARBUCKS COFFEE MUMBAI',
            amount: 420,
            balance: 18420.50,
            type: 'debit',
            category: 'Food & Dining',
            confidence: 0.95,
            rawText: 'Date: 11 Dec 2025\nDescription: STARBUCKS COFFEE MUMBAI\nAmount: -420.00\nBalance after transaction: 18,420.50',
          },
          {
            userId: user.id,
            organizationId: org.id,
            date: new Date('2025-12-11'),
            description: 'Uber Ride * Airport Drop',
            amount: 1250,
            balance: 17170.50,
            type: 'debit',
            category: 'Transportation',
            confidence: 0.92,
            rawText: 'Uber Ride * Airport Drop\n12/11/2025 → ₹1,250.00 debited\nAvailable Balance → ₹17,170.50',
          },
          {
            userId: user.id,
            organizationId: org.id,
            date: new Date('2025-12-10'),
            description: 'Amazon.in Order #403-1234567-8901234',
            amount: 2999,
            balance: 14171.50,
            type: 'debit',
            category: 'Shopping',
            confidence: 0.88,
            rawText: 'txn123 2025-12-10 Amazon.in Order #403-1234567-8901234 ₹2,999.00 Dr Bal 14171.50 Shopping',
          },
        ],
      });
      console.log('✓ Created sample transactions for user1');
    }
  }

  console.log('✅ Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
