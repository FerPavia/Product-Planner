import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const pm = await prisma.user.findUnique({ where: { email: "pm@example.com" } });
  const team = await prisma.user.findUnique({ where: { email: "team@example.com" } });
  if (!pm || !team) {
    console.log("Seed users not found. Run npm run seed first.");
    return;
  }

  const project = await prisma.project.create({
    data: {
      name: "Portal Cliente Acme",
      clientName: "Acme Corp",
      description: "Rediseño del portal de clientes",
      ownerId: pm.id,
      status: "ACTIVE",
      aspects: {
        create: [
          {
            name: "Investigación y descubrimiento",
            description: "Entrevistas con stakeholders y análisis de necesidades",
            weight: 2,
            estimatedHours: 20,
            orderIndex: 0,
            tasks: {
              create: [
                {
                  title: "Entrevistas con stakeholders",
                  weight: 3,
                  estimatedHours: 8,
                  status: "DONE",
                  assigneeId: team.id,
                },
                {
                  title: "Benchmark de competidores",
                  weight: 1,
                  estimatedHours: 6,
                  status: "IN_PROGRESS",
                  assigneeId: team.id,
                },
              ],
            },
          },
          {
            name: "Diseño UX/UI",
            description: "Wireframes, prototipos y sistema de diseño",
            weight: 3,
            estimatedHours: 40,
            orderIndex: 1,
            tasks: {
              create: [
                {
                  title: "Wireframes de alta fidelidad",
                  weight: 2,
                  estimatedHours: 16,
                  status: "TODO",
                  assigneeId: team.id,
                },
              ],
            },
          },
        ],
      },
    },
    include: { aspects: { include: { tasks: true } } },
  });

  console.log("Demo project created:", project.id);
}

main()
  .then(async () => await prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
