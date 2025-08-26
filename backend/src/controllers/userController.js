// userController.js

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import validator from "validator";
import jwt from "jsonwebtoken";

const prisma = new PrismaClient();

// User Input Validation Function
const validateUserInput = (name, email, password, address, isNewUser = true) => {
  const errors = [];

  // Name validation
  if (name && (name.length < 20 || name.length > 60)) {
    errors.push("Name must be between 20 and 60 characters.");
  }

  // Email validation
  if (email && !validator.isEmail(email)) {
    errors.push("Please provide a valid email address.");
  }

  // Password validation (only for new users or if password is provided for update)
  if (isNewUser || password) {
    if (!password || password.length < 8 || password.length > 16) {
      errors.push("Password must be 8-16 characters long.");
    } else {
      // 8-16 characters, at least one uppercase letter and one special character.
      const passwordRegex = /^(?=.*[A-Z])(?=.*[^a-zA-Z0-9]).{8,16}$/;
      if (!passwordRegex.test(password)) {
        errors.push("Password must include at least one uppercase letter and one special character.");
      }
    }
  }

  // Address validation
  if (address && address.length > 400) {
    errors.push("Address cannot exceed 400 characters.");
  }

  return errors;
};

// Function to generate a JWT token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "1h", // Token expires in 1 hour
  });
};

// ✅ For public - Register a new user
export const registerUser = async (req, res) => {
  const { name, email, password, address } = req.body;
  try {
    const validationErrors = validateUserInput(name, email, password, address);
    if (validationErrors.length > 0) {
      return res.status(400).json({ message: validationErrors.join(" ") });
    }

    const userExists = await prisma.user.findUnique({ where: { email } });
    if (userExists) {
      return res.status(409).json({ message: "A user with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        address,
        role: "user", // Default role is normal user
      },
      select: { id: true, name: true, email: true, address: true, role: true },
    });
    
    const token = generateToken(newUser.id);
    res.status(201).json({ user: newUser, token });
  } catch (error) {
    res.status(500).json({ message: "Error registering user.", error });
  }
};

// ✅ For admin - get all users
export const getUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ For admin - Add a new user
export const addUser = async (req, res) => {
  const { name, email, password, address, role } = req.body;
  try {
    const validationErrors = validateUserInput(name, email, password, address);
    if (validationErrors.length > 0) {
      return res.status(400).json({ message: validationErrors.join(" ") });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        address,
        role,
      },
      select: { id: true, name: true, email: true, address: true, role: true },
    });
    res.status(201).json(newUser);
  } catch (error) {
    if (error.code === 'P2002' && error.meta?.target.includes('email')) {
      return res.status(409).json({ message: "A user with this email already exists." });
    }
    res.status(500).json({ message: error.message });
  }
};

// ✅ For admin - Update an existing user
export const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, address, role } = req.body;
  try {
    const validationErrors = validateUserInput(name, email, null, address, false); // password is not required for update
    if (validationErrors.length > 0) {
      return res.status(400).json({ message: validationErrors.join(" ") });
    }

    const updatedUser = await prisma.user.update({
      where: { id: parseInt(id) },
      data: {
        name,
        email,
        address,
        role,
      },
      select: { id: true, name: true, email: true, address: true, role: true },
    });
    res.json(updatedUser);
  } catch (error) {
    if (error.code === 'P2002' && error.meta?.target.includes('email')) {
      return res.status(409).json({ message: "This email is already taken by another user." });
    }
    res.status(500).json({ message: error.message });
  }
};

// ✅ For admin - Delete a user
export const deleteUser = async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.user.delete({
      where: { id: parseInt(id) },
    });
    res.json({ message: "User deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ For user - get their own profile
export const getCurrentUser = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, address: true, role: true },
    });
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ For store owner - get their own profile
export const getStoreOwnerProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId, role: "store_owner" },
      select: { id: true, name: true, email: true, address: true, role: true, store: true },
    });
    if (!user) return res.status(404).json({ message: "Store owner not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};