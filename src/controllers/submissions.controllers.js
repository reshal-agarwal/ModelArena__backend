import prisma from "../prisma.js";

export async function submitScore(req, res) {
  const { teamId, score } = req.body;

  if (!teamId || score === undefined) {
    return res.status(400).json({
      error: "teamId and score are required",
    });
  }

  const team = await prisma.team.findUnique({
    where: { id: teamId },
  });

  if (!team) {
    return res.status(404).json({ error: "Team not found" });
  }

  const submission = await prisma.submission.upsert({
    where: { teamId },
    update: { score },
    create: { teamId, score },
  });

  res.json(submission);
}

export async function getSubmissions(req, res) {
  const submissions = await prisma.submission.findMany({
    include: { team: true },
    orderBy: { updatedAt: "desc" },
  });

  res.json(submissions);
}
