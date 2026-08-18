const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const course = await prisma.course.findFirst({
    where: {
      code: {
        contains: 'INFS',
        mode: 'insensitive'
      },
      title: {
        contains: 'Collection Development',
        mode: 'insensitive'
      }
    }
  });

  if (course) {
    const updated = await prisma.course.update({
      where: { id: course.id },
      data: { program: 'BA Information Studies' }
    });
    console.log('Successfully updated course:', updated.code, updated.title, 'to program:', updated.program);
  } else {
    console.log('Course not found in database.');
    
    // Let's just list all INFS courses to see what the exact code is
    const infsCourses = await prisma.course.findMany({
      where: { code: { contains: 'INFS', mode: 'insensitive' } }
    });
    console.log('Available INFS courses:', infsCourses);
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
