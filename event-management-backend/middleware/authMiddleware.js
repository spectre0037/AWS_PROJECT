const { getRoleByIssuer } = require('../config/cognito');
const { verifyCognitoJwt } = require('../services/jwtService');

function extractBearerToken(req) {
    const header = req.headers.authorization || '';

    if (!header.startsWith('Bearer ')) {
        return null;
    }

    return header.slice(7);
}

async function authenticateToken(req, res, next) {
    try {
        const token = extractBearerToken(req);

        if (!token) {
            return res.status(401).json({ success: false, error: 'Authorization token missing' });
        }

        const claims = await verifyCognitoJwt(token);
        const role = getRoleByIssuer(claims.iss) || claims['custom:role'] || claims.role || 'student';

        req.user = {
            ...claims,
            role,
            token
        };

        return next();
    } catch (error) {
        return res.status(401).json({ success: false, error: 'Invalid or expired token' });
    }
}

function requireRole(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ success: false, error: 'Unauthorized' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({ success: false, error: 'Forbidden for this role' });
        }

        return next();
    };
}

module.exports = {
    authenticateToken,
    requireRole
};