import prisma from "../prisma.js";

// 1. REGISTER USER
export const registerUser = async (req, res) => {
  const { email, name, regNo } = req.body;

  // Basic Validation
  if (!email || !regNo) {
    return res.status(400).json({
      error: "Email and Registration Number are required",
    });
  }

  try {
    const newUser = await prisma.user.create({
      data: {
        email,    // Acts as @id
        name,
        regNo,
        // hasTeam and isTeamLeader default to false in schema
      },
    });

    res.status(201).json(newUser);
  } catch (error) {
    // Handle Unique Constraint (P2002) for email or regNo
    if (error.code === 'P2002') {
      res.status(400).json({ error: "User with this email or Reg No already exists" });
    } else {
      res.status(500).json({ error: "Registration failed" });
    }
  }
};

// 2. GET USER PROFILE
export const getUserProfile = async (req, res) => {
  const email = req.user.email; // Verified from auth middleware

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        // Since we are using an array of strings for teamMembers,
        // we check the teamsLed relation or manually find the team
        teamsLed: true 
      }
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // If they have a team but aren't the leader, we find the team by member array
    let teamData = null;
    if (user.hasTeam) {
      teamData = await prisma.team.findFirst({
        where: {
          teamMembers: { has: email }
        }
      });
    }

    res.json({
      ...user,
      currentTeam: teamData
    });
  } catch (error) {
    res.status(500).json({ error: "Error fetching profile" });
  }
};