import { PrismaClient, Prisma } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';

const connectionString = process.env.DATABASE_URL!;
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding database...');

  const expenses = [
    {
      date: new Date('2025-12-15'),
      amount: new Prisma.Decimal('45.50'),
      category: 'Food',
      description: 'Grocery shopping at Whole Foods',
    },
    {
      date: new Date('2025-12-14'),
      amount: new Prisma.Decimal('12.00'),
      category: 'Transportation',
      description: 'Uber ride to office',
    },
    {
      date: new Date('2025-12-13'),
      amount: new Prisma.Decimal('89.99'),
      category: 'Entertainment',
      description: 'Movie tickets and popcorn',
    },
    {
      date: new Date('2025-12-10'),
      amount: new Prisma.Decimal('150.00'),
      category: 'Bills',
      description: 'Electricity bill - December',
    },
    {
      date: new Date('2025-12-08'),
      amount: new Prisma.Decimal('35.75'),
      category: 'Shopping',
      description: 'New headphones from Amazon',
    },
    {
      date: new Date('2025-11-25'),
      amount: new Prisma.Decimal('200.00'),
      category: 'Other',
      description: 'Birthday gift for friend',
    },
    {
      date: new Date('2025-12-18'),
      amount: new Prisma.Decimal('28.50'),
      category: 'Food',
      description: 'Lunch at local cafe',
    },
    {
      date: new Date('2025-12-17'),
      amount: new Prisma.Decimal('65.00'),
      category: 'Transportation',
      description: 'Gas for car',
    },
  ];

  for (const expense of expenses) {
    await prisma.expense.create({ data: expense });
  }

  console.log('Seed data created successfully!');
  console.log(`Created ${expenses.length} expenses`);
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
