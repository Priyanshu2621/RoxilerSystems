import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting seeding process...");

  // Hash passwords
  const adminPassword = await bcrypt.hash("Admin@123", 10);
  const ownerPassword = await bcrypt.hash("Owner@123", 10);
  const userPassword = await bcrypt.hash("User@123", 10);

  // ✅ Create Admin
  const admin = await prisma.user.upsert({
    where: { email: "admin@storescore.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@storescore.com",
      password: adminPassword,
      address: "Admin HQ",
      role: "admin",
    },
  });
  console.log("✅ Admin ready:", admin.email);

  // ✅ Create Store Owner
  const storeOwner = await prisma.user.upsert({
    where: { email: "owner@storescore.com" },
    update: {},
    create: {
      name: "Store Owner",
      email: "owner@storescore.com",
      password: ownerPassword,
      address: "Market Street",
      role: "store_owner",
      store: {
        create: {
          name: "My Coffee Hub",
          email: "coffeehub@gmail.com",
          address: "Shop 1, Park Avenue",
        },
      },
    },
  });
  console.log("✅ Store Owner ready:", storeOwner.email);

  // ✅ Create Normal Users
  const users = [
    { name: "Alice", email: "alice@example.com" },
    { name: "Bob", email: "bob@example.com" },
    { name: "Charlie", email: "charlie@example.com" },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: {
        name: user.name,
        email: user.email,
        password: userPassword,
        address: "City Center",
        role: "user",
      },
    });
    console.log(`✅ User created: ${user.email}`);
  }
}

main()
  .then(() => console.log("🌱 Seeding completed successfully"))
  .catch((e) => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
