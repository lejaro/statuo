import pool from "../lib/db/db.js"

export async function requireAuth(req, res, next){
    const sessionId = req.cookies?.session_id;

    if(!sessionId){
        return res.status(401).json({ error: "Unauthorized" });
    };

    const results = await pool.query('SELECT users.id, users.name, users.email, users.role, users.is_active FROM sessions JOIN users ON users.id = sessions.user_id WHERE sessions.id = $1 AND sessions.expires_at > NOW()', [sessionId]);

    if(results.rows.length === 0){
        return res.status(401).json({ error: "Unauthorized" });
    }

    const user = results.rows[0];
    if(!user.is_active){
        return res.status(403).json({ error: "Account is disabled" });
    }

    req.user = { id: user.id,
                 name: user.name,
                 email: user.email,
                 role: user.role,
    };
    next();
    
}

export function requireRole(...allowedRoles){
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)){
            return res.status(403).json({ error: "Forbidden" });
        }
        next();
    };
}