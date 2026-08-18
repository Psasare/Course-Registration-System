import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Clear existing
  await prisma.registration.deleteMany()
  await prisma.course.deleteMany()
  await prisma.user.deleteMany()

  // 1. Create Default Admin & Advisors (Lecturers)
  const admin = await prisma.user.create({
    data: {
      studentId: 'admin1',
      name: 'System Administrator',
      password: 'password123',
      role: 'ADMIN',
    }
  })

  console.log(`Database seeded successfully! Only System Admin was created.`)
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
