const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  console.log('Registrations:', await prisma.registration.findMany({ select: { id: true, studentId: true, status: true, semester: true } }));
}
main().catch(console.error).finally(() => prisma.$disconnect());
