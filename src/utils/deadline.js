/**
 * Checks whether the submission deadline has passed
 * @returns {boolean} true if deadline passed, false otherwise
 */

export function isDeadlinePassed() {
  if (!process.env.SUBMISSION_DEADLINE) {
    throw new Error("SUBMISSION_DEADLINE is not defined in .env");
  }

  const deadline = new Date(process.env.SUBMISSION_DEADLINE);
  const now = new Date();

  return now > deadline;
}
