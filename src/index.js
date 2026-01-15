import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import userRoutes from "./routes/user.routes.js";
import teamRoutes from "./routes/team.routes.js";
import submissionsRoutes from "./routes/submissions.routes.js";
import csvRoutes from "./routes/csv.routes.js";
import leaderboardRoutes from "./routes/leaderboard.routes.js";
import finalLeaderboardRoutes from "./routes/finalLederboard.routes.js";



dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend running");
});

app.use("/users", userRoutes);
app.use("/teams", teamRoutes);
app.use("/submissions", submissionsRoutes);
app.use("/upload-csv", csvRoutes);
app.use("/leaderboard", leaderboardRoutes);
app.use("/final-leaderboard", finalLeaderboardRoutes);


app.listen(3000, () => {
  console.log("Server running at http://localhost:3000");
});
