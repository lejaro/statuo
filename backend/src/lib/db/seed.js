import "dotenv/config";
import pool from "./db.js";
import bcrypt from "bcrypt";

async function seed() {
    const name = process.env.SEED_NAME_ADMIN || "Admin";
    const email = process.env.SEED_EMAIL_ADMIN || "admin@statuo.local";
    const password = process.env.SEED_PASSWORD_ADMIN || "password"

    const normalizedEmail = email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(password, 10);

    const result = await pool.query(
        "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4) ON CONFLICT (email) DO NOTHING RETURNING id, email, role",
        [name, normalizedEmail, passwordHash, "admin"]
    );

    if (result.rowCount === 0) {
        console.log("Admin user already exists, skipping.");
    } else {
        console.log("Seeded admin user:", result.rows[0]);
    }
};

try {
    await seed();
} catch (err) {
    console.error("Seed failed:", err);
    process.exitCode = 1
} finally {
    await pool.end();
}