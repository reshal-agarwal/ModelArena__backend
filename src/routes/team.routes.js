import { Router } from "express";
import { createTeam, getTeams } from "../controllers/team.controllers.js";

const router = Router();

router.post("/", createTeam);
router.get("/", getTeams);

export default router;
