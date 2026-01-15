import { Router } from "express";
import prisma from "../prisma.js";

const router = Router();

/**
 * FREEZE LEADERBOARD
 * POST /freeze-leaderboard
 * (Call ONCE after deadline)
 */
router.post("/", async (req, res) => {
  try {
    const submissions = await prisma.submission.findMany({
      orderBy: [{ score: "desc" }, { updatedAt: "asc" }],
      include: {
        team: true,
      },
    });

    // Clear existing final leaderboard (safety)
    await prisma.finalLeaderboard.deleteMany();

    // Create snapshot
    const finalEntries = submissions.map((entry, index) => ({
      rank: index + 1,
      teamId: entry.team.id,
      teamName: entry.team.name,
      score: entry.score,
    }));

    await prisma.finalLeaderboard.createMany({
      data: finalEntries,
    });

    res.json({
      message: "Final leaderboard frozen successfully",
      totalTeams: finalEntries.length,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to freeze leaderboard" });
  }
});

/**
 * GET FINAL LEADERBOARD
 * GET /final-leaderboard
 */
router.get("/", async (_req, res) => {
  const leaderboard = await prisma.finalLeaderboard.findMany({
    orderBy: { rank: "asc" },
  });

  res.json(leaderboard);
});


export default router;
