const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  await prisma.user.updateMany({ 
    where: { role: 'STUDENT' }, 
    data: { advisorId: '0b651c06-720c-4058-bd25-266a8f140d45' } 
  });
  console.log('Updated all students to Dr. Florence Entsuah');
}
main().catch(console.error).finally(() => prisma.$disconnect());
