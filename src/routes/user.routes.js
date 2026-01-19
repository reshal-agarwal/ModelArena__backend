import express from "express";
import { registerUser, getUserProfile } from "../controllers/user.controllers.js";

const router = express.Router();

// POST /api/users/register
router.post("/register", registerUser);

// GET /api/users/:id
router.get("/:id", getUserProfile);

export default router;