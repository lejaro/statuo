import express from "express";
import cors from "cors";
import pool from "./lib/db/db.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/health/db", async (req, res) => {
    const result = await pool.query("SELECT NOW()");
    res.json({ db: "ok", time: result.rows[0].now });
});

export default app;
