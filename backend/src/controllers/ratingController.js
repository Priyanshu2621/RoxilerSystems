import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Add rating (user)
export const addRating = async (req, res) => {
  try {
    const { storeId, rating, feedback } = req.body;
    const userId = req.user.id;

    const newRating = await prisma.rating.create({
      data: { storeId, rating, feedback, userId },
    });

    res.json({ message: "Rating submitted", rating: newRating });
  } catch (error) {
    res.status(500).json({ message: "Error adding rating", error });
  }
};

// Get all ratings for store owner
export const getMyStoreRatings = async (req, res) => {
  try {
    const ownerId = req.user.id;

    const store = await prisma.store.findFirst({
      where: { ownerId },
      select: { id: true },
    });

    if (!store) return res.status(404).json({ message: "Store not found for this user." });

    const ratings = await prisma.rating.findMany({
      where: { storeId: store.id },
      include: { user: { select: { name: true, id: true } } },
    });

    res.json(ratings);
  } catch (error) {
    res.status(500).json({ message: "Error fetching ratings.", error });
  }
};
