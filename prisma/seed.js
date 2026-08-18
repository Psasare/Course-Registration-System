const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // 1. Create Users
  const admin = await prisma.user.upsert({
    where: { studentId: 'admin1' },
    update: {},
    create: {
      studentId: 'admin1',
      name: 'System Admin',
      password: 'password123',
      role: 'ADMIN',
    },
  });

  const advisor1 = await prisma.user.upsert({
    where: { studentId: 'adv1' },
    update: {},
    create: {
      studentId: 'adv1',
      name: 'Dr. Philip Kankam',
      password: 'password123',
      role: 'ADVISOR',
    },
  });

  const student1 = await prisma.user.upsert({
    where: { studentId: '10912345' },
    update: { name: 'Emmanuel Quaye' },
    create: {
      studentId: '10912345',
      name: 'Emmanuel Quaye',
      password: 'password123',
      role: 'STUDENT',
      level: 200,
      advisorId: advisor1.id,
    },
  });

  // 2. Create Courses
  const courses = [
    { code: 'CSCD 201', title: 'Information Systems', credits: 3, level: 200, type: 'CORE' },
    { code: 'CSCD 205', title: 'Programming I', credits: 3, level: 200, type: 'CORE' },
    { code: 'CSCD 211', title: 'Computer Organization', credits: 3, level: 200, type: 'CORE' },
    { code: 'MATH 223', title: 'Calculus II', credits: 3, level: 200, type: 'ELECTIVE' },
    { code: 'UGRC 210', title: 'Academic Writing II', credits: 3, level: 200, type: 'CORE' },
    { code: 'CSCD 301', title: 'Data Structures', credits: 3, level: 300, type: 'CORE' },
    { code: 'CSCD 101', title: 'Introduction to Computer Science', credits: 3, level: 100, type: 'CORE' },
  ];

  for (const c of courses) {
    await prisma.course.upsert({
      where: { code: c.code },
      update: {},
      create: c,
    });
  }

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
