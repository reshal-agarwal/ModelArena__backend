import { Router } from "express";
import { submitScore, getSubmissions } from "../controllers/submissions.controllers.js";
import { submissionDeadline } from "../middleware/deadline.middleware.js";

const router = Router();

router.post("/", submissionDeadline, submitScore);
router.get("/", getSubmissions);

export default router;
