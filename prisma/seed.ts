import { hash } from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const roleDefinitions = [
    { name: "OWNER", description: "Full platform control" },
    { name: "ADMIN", description: "Content and user management" },
    { name: "EDITOR", description: "Content-only access" },
  ];

  for (const role of roleDefinitions) {
    await prisma.role.upsert({
      where: { name: role.name },
      update: { description: role.description },
      create: role,
    });
  }

  const seedEmail = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase();
  const seedPassword = process.env.ADMIN_SEED_PASSWORD;

  if (!seedEmail || !seedPassword) {
    throw new Error("ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD must be set before seeding.");
  }

  const passwordHash = await hash(seedPassword, 12);
  const ownerRole = await prisma.role.findUnique({ where: { name: "OWNER" } });
  if (!ownerRole) {
    throw new Error("OWNER role could not be resolved.");
  }

  const seededUser = await prisma.user.upsert({
    where: { email: seedEmail },
    update: {
      passwordHash,
      status: "ACTIVE",
      name: "Owner",
    },
    create: {
      email: seedEmail,
      passwordHash,
      status: "ACTIVE",
      name: "Owner",
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: seededUser.id,
        roleId: ownerRole.id,
      },
    },
    update: {},
    create: {
      userId: seededUser.id,
      roleId: ownerRole.id,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    await prisma.$disconnect();
    throw error;
  });
