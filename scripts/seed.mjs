import { createHash } from 'node:crypto';
import { PrismaClient } from '@prisma/client';

const apiKey = process.env.SANDBOX_API_KEY;
if (!apiKey) {
  throw new Error('SANDBOX_API_KEY must be set before seeding the sandbox merchant');
}

const prisma = new PrismaClient();
const apiKeyHash = createHash('sha256').update(apiKey).digest('hex');

try {
  await prisma.merchant.upsert({
    where: { apiKeyHash },
    create: { name: 'Sandbox Merchant', apiKeyHash },
    update: { name: 'Sandbox Merchant' },
  });
} finally {
  await prisma.$disconnect();
}
