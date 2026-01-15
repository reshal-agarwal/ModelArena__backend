import prisma from "../prisma.js";

//create team 
export async function createTeam(req, res) {
  const { name, leaderId } = req.body;

  if (!name || !leaderId) {
    return res.status(400).json({
      error: "Team name and leaderId are required",
    });
  }

  const leader = await prisma.user.findUnique({
    where: { id: leaderId },
  });

  if (!leader) {
    return res.status(404).json({
      error: "Leader not found",
    });
  }

  const team = await prisma.team.create({
    data: {
      name,
      leaderId,
    },
  });

  res.json(team);
}

//getter for teams 
export async function getTeams(req, res) {
  const teams = await prisma.team.findMany({
    include: {
      leader: true,
    },
  });

  res.json(teams);
}
