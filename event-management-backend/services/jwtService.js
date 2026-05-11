const https = require('https');
const jwt = require('jsonwebtoken');
const jwkToPem = require('jwk-to-pem');

const jwksCache = new Map();

function fetchJson(url) {
    return new Promise((resolve, reject) => {
        https
            .get(url, (response) => {
                let body = '';

                response.on('data', (chunk) => {
                    body += chunk;
                });

                response.on('end', () => {
                    if (response.statusCode && response.statusCode >= 400) {
                        reject(new Error(`Failed to fetch JWKS from ${url}`));
                        return;
                    }

                    try {
                        resolve(JSON.parse(body));
                    } catch (error) {
                        reject(error);
                    }
                });
            })
            .on('error', reject);
    });
}

async function getJwks(issuer) {
    const cached = jwksCache.get(issuer);

    if (cached && Date.now() - cached.fetchedAt < 10 * 60 * 1000) {
        return cached.jwks;
    }

    const jwks = await fetchJson(`${issuer}/.well-known/jwks.json`);
    jwksCache.set(issuer, {
        fetchedAt: Date.now(),
        jwks
    });

    return jwks;
}

async function verifyCognitoJwt(token) {
    const decoded = jwt.decode(token, { complete: true });

    if (!decoded || !decoded.header || !decoded.payload || !decoded.payload.iss) {
        throw new Error('Invalid token payload');
    }

    const jwks = await getJwks(decoded.payload.iss);
    const signingKey = jwks.keys.find((key) => key.kid === decoded.header.kid);

    if (!signingKey) {
        throw new Error('Unable to locate signing key');
    }

    const pem = jwkToPem(signingKey);

    return jwt.verify(token, pem, {
        issuer: decoded.payload.iss
    });
}

module.exports = {
    verifyCognitoJwt
};