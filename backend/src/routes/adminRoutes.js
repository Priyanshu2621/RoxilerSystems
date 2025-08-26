import express from "express";
import { getAllUsers, updateUser, deleteUser } from "../controllers/userController.js";
import { getAllStores, updateStore, deleteStore } from "../controllers/storeController.js";
import { getAdminStats } from "../controllers/adminController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ Protect all admin routes
router.use(protect, authorizeRoles("admin"));

// Users Management
router.get("/users", getAllUsers);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

// Stores Management
router.get("/stores", getAllStores);
router.put("/stores/:id", updateStore);
router.delete("/stores/:id", deleteStore);

// Dashboard Stats
router.get("/stats", getAdminStats);

export default router;
