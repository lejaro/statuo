import express from "express";
import cors from "cors";
import pool from "./lib/db/db.js";
import cookieParser from "cookie-parser";
import authRouter from "./routes/auth.js";
import usersRouter from "./routes/users.js";
import ticketsRouter from "./routes/tickets.js";

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.use("/auth", authRouter);
app.use("/users", usersRouter);
app.use("/tickets", ticketsRouter);

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/health/db", async (req, res) => {
    const result = await pool.query("SELECT NOW()");
    res.json({ db: "ok", time: result.rows[0].now });
});

app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ error: "Internal server error" })
});

export default app;
