import express from "express";
import morgan from "morgan";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/auth.js";
import trailerRoutes from "./routes/trailers.js";
import ratingRoutes from "./routes/ratings.js";



dotenv.config();
const app = express();

app.use(cors({ origin: true }));
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));
app.use("/uploads", express.static("uploads"));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/trailers", trailerRoutes);
app.use("/trailers", ratingRoutes);  

const port = process.env.PORT || 3000;
app.listen(port, "0.0.0.0", () => console.log(`API running on :${port}`));

