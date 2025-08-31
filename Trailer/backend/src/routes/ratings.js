import { Router } from "express";
import { requireAuth } from "../lib/auth.js";
import { Ratings } from "../lib/storage.js";

const r = Router();

r.get("/:id/ratings", (req, res) => {
  const list = Ratings.listByTrailer(req.params.id);
  const sum = Ratings.summary(req.params.id);
  res.json({ ratings: list, summary: { count: sum.count || 0, avg: sum.avg || 0 } });
});

r.post("/:id/ratings", requireAuth, (req, res) => {
  const s = Number(req.body?.score);
  if (!Number.isInteger(s) || s < 1 || s > 10) return res.status(400).json({ error: "score 1-10" });
  Ratings.upsert({ trailerId: req.params.id, userId: req.user.id, score: s });
  const sum = Ratings.summary(req.params.id);
  res.status(201).json({ ok: true, summary: { count: sum.count || 0, avg: sum.avg || 0 } });
});

export default r;

