import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs"; 

const prisma = new PrismaClient();

async function main() {
  const userEmail = "owner@storescore.com";
  const userPassword = "Owner@123";

  // Check if a user with the 'store_owner' role already exists
  const existingUser = await prisma.user.findUnique({ where: { email: userEmail } });
  if (existingUser) {
    console.log("✅ Store Owner already exists. Checking for associated store...");
    
    // Check if the existing store owner has a store
    const existingStore = await prisma.store.findUnique({ where: { ownerId: existingUser.id } });
    if (existingStore) {
      console.log(`✅ Store for this owner already exists: ${existingStore.name}`);
      return;
    }
    
    // If user exists but no store, create a store for them
    const newStore = await prisma.store.create({
      data: {
        name: "My Coffee Hub",
        email: "contact@mycoffeehub.com",
        address: "Shop 1, Park Avenue",
        owner: {
          connect: { id: existingUser.id }
        }
      }
    });
    console.log(`✅ New store '${newStore.name}' created and linked to existing owner.`);
    return;
  }
  
  // If the user doesn't exist, create both the user and the store
  console.log("Creating new store owner and store...");
  
  const hashedPassword = await bcrypt.hash(userPassword, 10);

  const newUser = await prisma.user.create({
    data: {
      name: "Store Owner Account",
      email: userEmail,
      address: "Shop No. 101, Market Street",
      password: hashedPassword,
      role: "store_owner",
      // Use the 'create' keyword to create the related Store record
      store: {
        create: {
          name: "My Coffee Hub",
          email: "contact@mycoffeehub.com",
          address: "Shop 1, Park Avenue",
        },
      },
    },
  });

  console.log(`✅ New Store Owner Created: ${newUser.email}`);
  console.log(`✅ Store for new owner created and linked automatically.`);
}

main().finally(() => prisma.$disconnect());