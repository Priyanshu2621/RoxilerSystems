// userRoutes.js

import express from "express";
import { 
  getUsers, 
  getCurrentUser,
  addUser,
  updateUser,
  deleteUser,
  registerUser, // New function for registration
  getStoreOwnerProfile // New function for store owners
} from "../controllers/userController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public route for new user registration
router.post("/register", registerUser);

// Admin routes, protected and restricted to 'admin' role
router.get("/", protect, authorizeRoles("admin"), getUsers);
router.post("/", protect, authorizeRoles("admin"), addUser);
router.put("/:id", protect, authorizeRoles("admin"), updateUser);
router.delete("/:id", protect, authorizeRoles("admin"), deleteUser);

// User routes, protected
router.get("/me", protect, getCurrentUser);

// Store owner route, protected and restricted to 'store_owner' role
router.get("/me/store", protect, authorizeRoles("store_owner"), getStoreOwnerProfile);

export default router;