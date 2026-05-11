const pool = require('../config/database');

async function upsertUserFromClaims({ email, fullName, role, cognitoSub, societyName = null }) {
    const result = await pool.query(
        `INSERT INTO users (email, full_name, role, society_name, cognito_sub)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (email)
         DO UPDATE SET full_name = EXCLUDED.full_name,
                       role = EXCLUDED.role,
                       society_name = EXCLUDED.society_name,
                       cognito_sub = EXCLUDED.cognito_sub,
                       is_active = true
         RETURNING *`,
        [email, fullName, role, societyName, cognitoSub]
    );

    return result.rows[0];
}

async function getOrCreateUserFromClaims(claims, fallbackRole = 'student') {
    const email = claims.email || claims.preferred_username || claims['cognito:username'];
    const fullName = claims.name || claims.given_name || claims.preferred_username || email;
    const role = claims.role || claims['custom:role'] || fallbackRole;

    return upsertUserFromClaims({
        email,
        fullName,
        role,
        societyName: claims['custom:society_name'] || null,
        cognitoSub: claims.sub
    });
}

async function findUserByTokenClaims(claims) {
    const result = await pool.query(
        'SELECT * FROM users WHERE cognito_sub = $1 OR email = $2 LIMIT 1',
        [claims.sub, claims.email || claims.preferred_username || claims['cognito:username']]
    );

    return result.rows[0] || null;
}

async function getUserIdForClaims(claims, fallbackRole = 'student') {
    const existing = await findUserByTokenClaims(claims);

    if (existing) {
        return existing;
    }

    return getOrCreateUserFromClaims(claims, fallbackRole);
}

async function listUsers({ role } = {}) {
    const params = [];
    const where = [];

    if (role) {
        params.push(role);
        where.push(`role = $${params.length}`);
    }

    const query = `SELECT * FROM users ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at DESC`;
    const result = await pool.query(query, params);

    return result.rows;
}

module.exports = {
    upsertUserFromClaims,
    getOrCreateUserFromClaims,
    findUserByTokenClaims,
    getUserIdForClaims,
    listUsers
};