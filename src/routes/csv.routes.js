import { Router } from "express";
import multer from "multer";
import { uploadCsv } from "../controllers/csv.controllers.js";
import { submissionDeadline } from "../middleware/deadline.middleware.js";

const router = Router();
const upload = multer({ dest: "uploads/" });

router.post("/", submissionDeadline, upload.single("file"), uploadCsv);

export default router;
