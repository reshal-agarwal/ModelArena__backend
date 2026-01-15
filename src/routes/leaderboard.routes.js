import { Router } from "express";
import prisma from "../prisma.js";

const router = Router();

//get leaderboard 
router.get("/", async (req, res) => {
  try {
    const leaderboard = await prisma.submission.findMany({
      orderBy: [
        { score: "desc" },       
        { updatedAt: "asc" },    // earlier submission wins
      ],
      include: {
        team: {
          include: {
            leader: true,
          },
        },
      },
    });


    const formatted = leaderboard.map((entry, index) => ({
      rank: index + 1,
      teamId: entry.team.id,
      teamName: entry.team.name,
      score: entry.score,
      submittedAt: entry.updatedAt,
      leader: {
        id: entry.team.leader.id,
        name: entry.team.leader.name,
        email: entry.team.leader.email,
      },
    }));

    res.json(formatted);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
});

export default router;
