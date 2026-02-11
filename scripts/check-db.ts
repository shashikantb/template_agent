import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  try {
    const userCount = await prisma.user.count();
    console.log(`Database check: Found ${userCount} users in SQLite database.`);
    const users = await prisma.user.findMany({ select: { email: true, role: true }});
    console.log('Current users in DB:', JSON.stringify(users, null, 2));
    
    if (userCount > 0) {
      console.log("✅ SQLite database is active and storing data.");
    } else {
      console.log("⚠️ SQLite database is active but empty.");
    }
  } catch (error) {
    console.error("❌ Error connecting to SQLite database:", error);
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
