import express from "express";
import pool from "../lib/db/db.js";
import { requireAuth } from "../middleware/auth.js";

const ticketsRouter = express.Router();

ticketsRouter.use(requireAuth);

ticketsRouter.post("/", async (req, res) => {
    const { title, description, priority, category_id } = req.body || {};

    if (
        typeof title !== "string" ||
        !title.trim() ||
        title.trim().length > 200 ||
        typeof description !== "string" ||
        !description.trim() ||
        !["high", "medium", "low"].includes(priority)
    ) {
        return res.status(400).json({ error: "Invalid title, description, or priority" });
    }

    if (category_id !== undefined && category_id !== null && (!Number.isInteger(category_id) || category_id <= 0)) {
        return res.status(400).json({ error: "Invalid category_id" });
    }

    try {
        const results = await pool.query(
            "INSERT INTO tickets (title, description, priority, category_id, requester_id) VALUES ($1, $2, $3, $4, $5) RETURNING *",
            [title.trim(), description.trim(), priority, category_id ?? null, req.user.id]
        );
        return res.status(201).json(results.rows[0]);
    } catch (err) {
        if (err.code === "23503") {
            return res.status(400).json({ error: "Invalid category_id" });
        }
        throw err;
    }
});

ticketsRouter.get("/", async (req, res) => {
    const { status, priority } = req.query;

    if (status !== undefined && !["open", "in-progress", "resolved", "closed"].includes(status)) {
        return res.status(400).json({ error: "Invalid status filter" });
    }

    if (priority !== undefined && !["low", "medium", "high"].includes(priority)) {
        return res.status(400).json({ error: "Invalid priority filter" });
    }

    const requesterId = req.user.role === "requester" ? req.user.id : null;

    const results = await pool.query(
        `SELECT id, title, description, status, priority, category_id, requester_id, assignee_id, created_at, updated_at, resolved_at
         FROM tickets
         WHERE ($1::integer IS NULL OR requester_id = $1)
           AND ($2::text IS NULL OR status = $2)
           AND ($3::text IS NULL OR priority = $3)
         ORDER BY created_at DESC`,
        [requesterId, status ?? null, priority ?? null]
    );

    return res.json({ tickets: results.rows });
});

export default ticketsRouter;