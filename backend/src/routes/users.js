import express from "express";
import bcrypt from "bcrypt";
import pool from "../lib/db/db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const usersRouter = express.Router();

usersRouter.use(requireAuth, requireRole("admin"));

usersRouter.post("/", async (req, res) => {
    const { name, email, password, role } = req.body || {};

    if (typeof name !== "string" || !name.trim() || typeof email !== "string" || !email.trim() || typeof password !== "string" || !password.trim() || !role || !["requester", "agent", "admin"].includes(role)) {
        return res.status(400).json({ error: "Invalid input" });
    }

    const nameTrimmed = name.trim();
    const emailTrimmed = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 10);

    try {
        const result = await pool.query("INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, is_active, created_at", [nameTrimmed, emailTrimmed, passwordHash, role]);
        return res.status(201).json(result.rows[0]);
    } catch (err) {
        if (err.code === "23505") {
            return res.status(409).json({ error: "Email already exists" });
        }
        throw err;
    }
});

usersRouter.get("/", async (req, res) => {
    const results = await pool.query('SELECT id, name, email, role, is_active, created_at FROM users ORDER BY id ASC');

    return res.status(200).json({ users: results.rows });
})

usersRouter.patch("/:id", async (req, res) => {
    const userId = Number(req.params.id);

    if (!Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({ error: "Invalid user id" });
    }

    const { role, is_active } = req.body || {};

    if (role === undefined && is_active === undefined) {
        return res.status(400).json({ error: "Provide role or is_active" });
    }

    if (role !== undefined && !["requester", "agent", "admin"].includes(role)) {
        return res.status(400).json({ error: "Invalid role" });
    }

    if (is_active !== undefined && typeof is_active !== "boolean") {
        return res.status(400).json({ error: "Invalid role" });
    }

    if (userId === req.user.id && is_active === false) {
        return res.status(400).json({ error: "Cannot disable your own account" });
    }

    const results = await pool.query('UPDATE users SET role = COALESCE($1, role), is_active = COALESCE($2, is_active) WHERE id = $3 RETURNING id, name, email, role, is_active, created_at', [role ?? null, is_active ?? null, userId]);
    if (results.rows.length === 0) {
        return res.status(404).json({ error: "User not found" });
    }

    return res.status(200).json(results.rows[0]);

});

export default usersRouter;