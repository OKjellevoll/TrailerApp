import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../lib/auth.js";
import { spawn } from "child_process";
import fs from "fs";
import { Trailers, Renditions } from "../lib/storage.js";

const r = Router();
const upload = multer({ dest: "uploads/" });

r.post("/", requireAuth, (req, res) => {
  const { movieTitle, description, genre, ageRating, poster } = req.body || {};
  if (!movieTitle) return res.status(400).json({ error: "movieTitle required" });
  const { id } = Trailers.create({ movieTitle, description, genre, ageRating, poster });
  res.status(201).json({ id, movieTitle });
});

r.post("/:id/upload", requireAuth, upload.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "no file" });
  Trailers.setPath(req.params.id, req.file.path);
  res.json({ ok: true, id: req.params.id });
});

r.post("/:id/process", requireAuth, (req, res) => {
  const id = req.params.id;
  const t = Trailers.get(id);
  if (!t || !t.path) return res.status(400).json({ error: "missing file" });
  const out720 = `uploads/${id}-720.mp4`;
  Trailers.setStatus(id, "PROCESSING");

  const ff = spawn("ffmpeg", ["-y", "-i", t.path, "-vf", "scale=-2:720", "-preset", "veryslow", "-crf", "22", out720]);
  ff.on("close", (code) => {
    if (code === 0) {
      Renditions.add(id, out720, 720);
      Trailers.setStatus(id, "READY");
    } else {
      Trailers.setStatus(id, "FAILED");
    }
  });

  res.json({ started: true, id });
});

r.get("/:id", (req, res) => {
  const t = Trailers.get(req.params.id);
  if (!t) return res.status(404).json({ error: "not found" });
  res.json(t);
});

export default r;
