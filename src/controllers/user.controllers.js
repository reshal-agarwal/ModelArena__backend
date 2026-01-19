import prisma from "../prisma.js";

export async function registerUser(req, res) {
  const { id, email, regNum, name } = req.body;

  // Basic Validation
  if (!id || !email || !regNum) {
    return res.status(400).json({
      error: "User ID, Email, and Registration Number are required",
    });
  }

  try {
    const newUser = await prisma.user.create({
      data: {
        id,      // Manually provided ID (e.g., from Firebase)
        email,
        regNum,
        name,    // Optional field
      },
    });

    res.status(201).json(newUser);
  } catch (error) {
    // P2002 is the Prisma error code for unique constraint violations
    if (error.code === 'P2002') {
      const field = error.meta?.target;
      res.status(400).json({ 
        error: `A user with this ${field} already exists.` 
      });
    } else {
      console.error(error);
      res.status(500).json({ error: "Failed to register user" });
    }
  }
}
export async function getUserProfile(req, res) {
  const { id } = req.params;

  try {
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        // Fetches the team details where the user is a member
        team: {
          include: {
            submissions: true // Also shows if their team has made a submission
          }
        },
        // Fetches the array of teams this user leads
        teamsLed: true 
      },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: "Error fetching profile" });
  }
}