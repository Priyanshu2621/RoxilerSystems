import express from "express";
import { PrismaClient } from "@prisma/client";
import { protect } from "../middleware/authMiddleware.js";

const prisma = new PrismaClient();
const router = express.Router();

router.get("/user", protect, async (req, res) => {
  try {
    const ratings = await prisma.rating.findMany({
      where: { userId: req.user.id },
      include: { store: true },
    });
    res.json(ratings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
