import { isDeadlinePassed } from "../utils/deadline.js";

export function submissionDeadline(req, res, next) {
  if (isDeadlinePassed()) {
    return res.status(403).json({
      error: "Submission deadline has passed",
    });
  }
  next();
}
