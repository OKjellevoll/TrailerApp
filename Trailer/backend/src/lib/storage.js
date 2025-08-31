import Database from "better-sqlite3";
import { v4 as uuid } from "uuid";

const db = new Database("db.sqlite");
db.pragma("journal_mode = wal");

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL, name TEXT
);
CREATE TABLE IF NOT EXISTS trailers (
  id TEXT PRIMARY KEY, movieTitle TEXT NOT NULL,
  description TEXT, genre TEXT, ageRating TEXT,
  poster TEXT, path TEXT, status TEXT DEFAULT 'NEW'
);
CREATE TABLE IF NOT EXISTS renditions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  trailer_id TEXT NOT NULL, path TEXT NOT NULL, height INTEGER
);
CREATE TABLE IF NOT EXISTS ratings (
  trailer_id TEXT NOT NULL, user_id TEXT NOT NULL,
  score INTEGER NOT NULL CHECK(score BETWEEN 1 AND 10),
  created_at INTEGER NOT NULL DEFAULT (strftime('%s','now')),
  PRIMARY KEY (trailer_id, user_id)
);
`);

export const Users = {
  create({ email, password_hash, name }) {
    const id = uuid();
    db.prepare(
      "INSERT INTO users(id,email,password_hash,name) VALUES (?,?,?,?)"
    ).run(id, email, password_hash, name || null);
    return { id, email, name };
  },
  findByEmail(email) {
    return db.prepare("SELECT * FROM users WHERE email=?").get(email);
  },
  findPublicById(id) {
    return db.prepare("SELECT id,email,name FROM users WHERE id=?").get(id);
  },
};

export const Trailers = {
  create({ movieTitle, description, genre, ageRating, poster }) {
    const id = uuid();
    db.prepare(
      "INSERT INTO trailers(id,movieTitle,description,genre,ageRating,poster) VALUES (?,?,?,?,?,?)"
    ).run(id, movieTitle, description || null, genre || null, ageRating || null, poster || null);
    return { id };
  },
  setPath(id, path) {
    db.prepare("UPDATE trailers SET path=?, status='UPLOADED' WHERE id=?").run(path, id);
  },
  setStatus(id, status) {
    db.prepare("UPDATE trailers SET status=? WHERE id=?").run(status, id);
  },
  get(id) {
    const t = db.prepare("SELECT * FROM trailers WHERE id=?").get(id);
    if (!t) return null;
    const renditions = db.prepare("SELECT path,height FROM renditions WHERE trailer_id=?").all(id);
    const summary = db.prepare("SELECT COUNT(*) count, ROUND(AVG(score),1) avg FROM ratings WHERE trailer_id=?").get(id);
    return { ...t, renditions, rating: { count: summary.count || 0, avg: summary.avg || 0 } };
  },
};

export const Renditions = {
  add(trailerId, path, height) {
    db.prepare("INSERT INTO renditions(trailer_id,path,height) VALUES (?,?,?)").run(trailerId, path, height);
  },
};

export const Ratings = {
  upsert({ trailerId, userId, score }) {
    db.prepare(`
      INSERT INTO ratings(trailer_id,user_id,score) VALUES (?,?,?)
      ON CONFLICT(trailer_id,user_id) DO UPDATE SET score=excluded.score, created_at=strftime('%s','now')
    `).run(trailerId, userId, score);
  },
  listByTrailer(trailerId) {
  return db.prepare(`
    SELECT r.trailer_id, r.user_id, r.score, r.created_at, u.name, u.email
    FROM ratings r
    JOIN users u ON u.id = r.user_id
    WHERE r.trailer_id = ?
    ORDER BY r.created_at DESC
  `).all(trailerId);
},
  summary(trailerId) {
    return db.prepare("SELECT COUNT(*) count, ROUND(AVG(score),1) avg FROM ratings WHERE trailer_id=?").get(trailerId);
  },
};
