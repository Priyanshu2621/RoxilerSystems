import express from "express";
import {
  getAllStores,
  getStoreByOwner,
  addStore,
  addStoreByOwner,
} from "../controllers/storeController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public: Get all stores
router.get("/", getAllStores);

// Store owner: Get their store
router.get("/me", protect, authorizeRoles("store_owner"), getStoreByOwner);

// Store owner: Add their own store
router.post("/me", protect, authorizeRoles("store_owner"), addStoreByOwner);

// Admin: Add store for any owner
router.post("/", protect, authorizeRoles("admin"), addStore);

export default router;
