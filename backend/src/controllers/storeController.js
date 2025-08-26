import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// ✅ Public: Get all stores with average rating
export const getAllStores = async (req, res) => {
  try {
    const stores = await prisma.store.findMany({
      include: { ratings: true },
    });

    const storesWithAvg = stores.map((store) => {
      const avgRating =
        store.ratings.length > 0
          ? store.ratings.reduce((sum, r) => sum + r.rating, 0) /
            store.ratings.length
          : 0;

      return { ...store, avgRating: parseFloat(avgRating.toFixed(1)) };
    });

    res.json(storesWithAvg);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Store owner: Get store by logged-in owner
export const getStoreByOwner = async (req, res) => {
  try {
    const userId = req.user.id;
    const store = await prisma.store.findFirst({
      where: { ownerId: userId },
      include: { ratings: true },
    });

    if (!store) {
      return res.status(404).json({ message: "Store not found for this owner." });
    }

    const avgRating =
      store.ratings.length > 0
        ? store.ratings.reduce((sum, r) => sum + r.rating, 0) /
          store.ratings.length
        : 0;

    res.json({ ...store, avgRating: parseFloat(avgRating.toFixed(1)) });
  } catch (error) {
    res.status(500).json({ message: "Error getting store data.", error });
  }
};

// ✅ Admin: Add new store (assign to store owner)
export const addStore = async (req, res) => {
  try {
    const { name, email, address, ownerId } = req.body;

    // Validate owner exists & role
    const owner = await prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner || owner.role !== "store_owner") {
      return res.status(400).json({ message: "Invalid store owner ID." });
    }

    const newStore = await prisma.store.create({
      data: { name, email, address, ownerId },
    });
    res.status(201).json(newStore);
  } catch (error) {
    res.status(500).json({ message: "Error adding store.", error });
  }
};

// ✅ Store owner: Add store for themselves (only if none exists)
export const addStoreByOwner = async (req, res) => {
  try {
    const { name, email, address } = req.body;
    const ownerId = req.user.id;

    if (req.user.role !== "store_owner") {
      return res.status(403).json({ message: "Only store owners can create stores." });
    }

    // Check if store already exists
    const existingStore = await prisma.store.findFirst({ where: { ownerId } });
    if (existingStore) {
      return res.status(400).json({ message: "You already have a store." });
    }

    const newStore = await prisma.store.create({
      data: { name, email, address, ownerId },
    });

    res.status(201).json(newStore);
  } catch (error) {
    res.status(500).json({ message: "Error creating store.", error });
  }
};
