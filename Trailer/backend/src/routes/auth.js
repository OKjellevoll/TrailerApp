// src/routes/auth.js
import { Router } from "express";
import bcrypt from "bcryptjs";
import { sign } from "../lib/auth.js";
import { Users } from "../lib/storage.js";

const r = Router();

// POST /auth/register  { email, password, name? }
r.post("/register", async (req, res) => {
  const { email, password, name } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "email & password required" });

  const existing = Users.findByEmail(email);
  if (existing) return res.status(409).json({ error: "email already registered" });

  const password_hash = await bcrypt.hash(password, 10);
  const u = Users.create({ email, password_hash, name });

  // “meaningful distinction”: simple admin rule via email
  const role = email.toLowerCase() === "admin@demo.test" ? "admin" : "user";

  const token = sign({ sub: u.id, email: u.email, name: u.name, role });
  res.status(201).json({ token, user: { id: u.id, email: u.email, name: u.name, role } });
});

// POST /auth/login  { email, password }
r.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "email & password required" });

  const u = Users.findByEmail(email);
  if (!u) return res.status(401).json({ error: "bad creds" });

  const ok = await bcrypt.compare(password, u.password_hash);
  if (!ok) return res.status(401).json({ error: "bad creds" });

  const role = u.role || (email.toLowerCase() === "admin@demo.test" ? "admin" : "user");
  const token = sign({ sub: u.id, email: u.email, name: u.name, role });
  res.json({ token, user: { id: u.id, email: u.email, name: u.name, role } });
});

export default r;
