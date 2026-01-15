import { Router } from "express";
import prisma from "../prisma.js";

const router = Router();

router.post("/", async (req, res) => {
  const { email, name } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  const user = await prisma.user.create({
    data: { email, name },
  });

  res.json(user);
});

router.get("/", async (_req, res) => {
  const users = await prisma.user.findMany();
  res.json(users);
});

export default router;
