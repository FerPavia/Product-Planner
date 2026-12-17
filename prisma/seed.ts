import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const hashed = await bcrypt.hash("pm123", 10);
  await prisma.user.upsert({
    where: { email: "pm@example.com" },
    update: {},
    create: {
      email: "pm@example.com",
      name: "Product Manager Demo",
      passwordHash: hashed,
      role: "PM",
    },
  });

  const teamHashed = await bcrypt.hash("team123", 10);
  await prisma.user.upsert({
    where: { email: "team@example.com" },
    update: {},
    create: {
      email: "team@example.com",
      name: "Team Member Demo",
      passwordHash: teamHashed,
      role: "TEAM_MEMBER",
    },
  });

  console.log("Seed users created: pm@example.com / pm123, team@example.com / team123");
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
