import fs from "fs";
import csv from "csv-parser";
import prisma from "../prisma.js";

// handling upload of csv
export async function uploadCsv(req, res) {
  const { teamId } = req.body;

  if (!req.file || !teamId) {
    return res.status(400).json({
      error: "CSV file and teamId are required",
    });
  }

  const team = await prisma.team.findUnique({
    where: { id: teamId },
  });

  if (!team) {
    fs.unlinkSync(req.file.path);
    return res.status(404).json({ error: "Team not found" });
  }

  let total = 0;
  let count = 0;

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on("data", (row) => {
      Object.values(row).forEach((value) => {
        const num = parseFloat(value);
        if (!isNaN(num)) {
          total += num;
          count++;
        }
      });
    })
    .on("end", async () => {
      fs.unlinkSync(req.file.path);

      if (count === 0) {
        return res.status(400).json({
          error: "CSV contains no numeric data",
        });
      }

      const score = Math.round((total / count) * 100);

      const submission = await prisma.submission.upsert({
        where: { teamId },
        update: { score },
        create: { teamId, score },
      });

      res.json({
        message: "CSV processed successfully",
        score,
        submission,
      });
    })
    .on("error", (err) => {
      fs.unlinkSync(req.file.path);
      console.error(err);
      res.status(500).json({ error: "Failed to process CSV" });
    });
}
