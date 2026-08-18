import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()
async function run() {
  const regs = await prisma.registration.findMany({ include: { course: true } });
  console.log("Registrations:", JSON.stringify(regs, null, 2));
}
run().catch(console.error).finally(() => prisma.$disconnect());
