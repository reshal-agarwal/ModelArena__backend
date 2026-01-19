import prisma from "../prisma.js";
import crypto from "crypto";

// Helper to generate 6-digit code
const generateTeamCode = () => crypto.randomBytes(3).toString('hex').toUpperCase();

// 1. CREATE TEAM
export const createTeam = async (req, res) => {
  const { name } = req.body;
  const email = req.user.email; // Verified via auth middleware

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    
    if (user.hasTeam) return res.status(400).json({ error: "Already in a team" });

    const teamCode = generateTeamCode();

    const newTeam = await prisma.team.create({
      data: {
        name,
        teamCode,
        leaderEmail: email,
        teamMembers: [email], // Leader is the first member
      }
    });

    // Update user status
    await prisma.user.update({
      where: { email },
      data: { hasTeam: true, isTeamLeader: true }
    });

    res.status(201).json({ message: "Team Created", team: newTeam });
  } catch (error) {
    res.status(500).json({ error: "Error creating team" });
  }
};

// 2. JOIN TEAM
export const joinTeam = async (req, res) => {
  const { teamCode } = req.body;
  const email = req.user.email;

  try {
    const team = await prisma.team.findUnique({ where: { teamCode } });

    if (!team) return res.status(404).json({ error: "Invalid Team Code" });
    if (team.teamMembers.length >= 3) return res.status(400).json({ error: "Team is full" });

    const user = await prisma.user.findUnique({ where: { email } });
    if (user.hasTeam) return res.status(400).json({ error: "You are already in a team" });

    // Update Team Members array and User status
    const updatedTeam = await prisma.team.update({
      where: { teamCode },
      data: { teamMembers: { push: email } }
    });

    await prisma.user.update({
      where: { email },
      data: { hasTeam: true }
    });

    res.status(200).json({ message: "Joined Team", team: updatedTeam });
  } catch (error) {
    res.status(500).json({ error: "Error joining team" });
  }
};

// 3. LEAVE TEAM
export const leaveTeam = async (req, res) => {
  const email = req.user.email;

  try {
    const team = await prisma.team.findFirst({
      where: { teamMembers: { has: email } }
    });

    if (!team) return res.status(404).json({ error: "Team not found" });

    // Logic: If user is the last member, delete the team
    if (team.teamMembers.length === 1) {
      await prisma.team.delete({ where: { id: team.id } });
    } else {
      // Remove email from array and handle leadership if necessary
      const newMembers = team.teamMembers.filter(m => m !== email);
      
      await prisma.team.update({
        where: { id: team.id },
        data: { 
          teamMembers: newMembers,
          // If leader leaves, assign next member as leader (optional logic)
          leaderEmail: team.leaderEmail === email ? newMembers[0] : team.leaderEmail 
        }
      });
    }

    // Reset User status
    await prisma.user.update({
      where: { email },
      data: { hasTeam: false, isTeamLeader: false }
    });

    res.status(200).json({ message: "Left team successfully" });
  } catch (error) {
    res.status(500).json({ error: "Error leaving team" });
  }
};