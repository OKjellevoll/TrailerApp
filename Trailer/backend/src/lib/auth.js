// backend/src/lib/auth.js
import jwt from "jsonwebtoken";

const { JWT_SECRET } = process.env;
if (!JWT_SECRET) console.warn("[auth] WARNING: JWT_SECRET not set");

export const sign = (payload, opts = {}) =>
  jwt.sign(payload, JWT_SECRET, { expiresIn: "2h", ...opts });

export const verify = (token) => jwt.verify(token, JWT_SECRET);

export const requireAuth = (req, res, next) => {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7).trim() : null;
  if (!token) return res.status(401).json({ error: "unauthorized" });
  try {
    const decoded = verify(token);
    // normalise so routes can use req.user.id
    req.user = { ...decoded, id: decoded.sub || decoded.id };
    next();
  } catch {
    res.status(401).json({ error: "unauthorized" });
  }
};
