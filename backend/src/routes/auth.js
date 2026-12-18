import express from "express";
import bcrypt from "bcrypt";
import pool from "../lib/db/db.js";
import crypto from "node:crypto";
import { requireAuth } from "../middleware/auth.js";

const authRouter = express.Router();
//login route
authRouter.post("/login", async (req, res) => {
    //gets request body from the frontend
    const { email, password } = req.body || {};

    //checks if request body is empty or invalid
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
        return res.status(400).json({ error: "Email and password are required" });
    }
    //normalizes email before query
    const normalizedEmail = email.trim().toLowerCase();
    //query for checking if email exists in the database
    const results = await pool.query('SELECT id, name, email, password_hash, role, is_active FROM users WHERE email = $1', [normalizedEmail]);
    //if no email matches, return error
    if (results.rows.length === 0) {
        return res.status(401).json({ error: "Invalid credentials" });
    }
    //gets user row object
    const user = results.rows[0];
    //checks if req password and the hashed password matches
    const isValid = await bcrypt.compare(password, user.password_hash);
    //if invalid, return error
    if (!isValid) {
        return res.status(401).json({ error: "Invalid credentials" });
    }
    //checks if user status is active, otherwise return error
    if (!user.is_active) {
        return res.status(403).json({ error: "Account disabled" });
    }

    //creates user session cookie
    const userSession = crypto.randomBytes(32).toString("hex");
    //sets 7 days session cookie lifespan
    const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
    const expiresAt = new Date(Date.now() + maxAgeMs);
    //inserts new session cookie in the sessions table with its respective user's id
    await pool.query('INSERT INTO sessions (id, user_id, expires_at) VALUES ($1, $2, $3)',
        [userSession, user.id, expiresAt]
    );

    //responds with the created session id
    res.cookie("session_id",
        userSession, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: maxAgeMs,
    }
    );
    //returns user's information
    return res.json({
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
        }
    });

});

authRouter.get("/me", requireAuth, (req, res) => {
    return res.json(req.user);
});

authRouter.post("/logout", requireAuth, async (req, res) => {
    const sessionId = req.cookies.session_id;
    await pool.query("DELETE FROM sessions WHERE id = $1", [sessionId]);

    res.clearCookie("session_id", {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
    });

    return res.json({ message: "Logged out" });
});

export default authRouter;