const {
    CognitoUser,
    AuthenticationDetails,
    CognitoUserAttribute
} = require('amazon-cognito-identity-js');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');

const { roleConfig } = require('../config/cognito');
const pool = require('../config/database');
const { upsertUserFromClaims } = require('../services/userService');

function getPool(role) {
    return roleConfig[role].pool;
}

function mapCognitoError(err) {
    const code = err?.code || 'UnknownError';
    const message = err?.message || 'Authentication failed';
    const statusCode = [
        'NotAuthorizedException',
        'UserNotFoundException',
        'UserNotConfirmedException',
        'CodeMismatchException',
        'ExpiredCodeException'
    ].includes(code)
        ? 400
        : 500;

    return {
        statusCode,
        code,
        message
    };
}

function sendChallengeRequired(res, resolve, challenge) {
    res.status(400).json({
        success: false,
        error: `Additional authentication challenge required: ${challenge}`,
        errorCode: 'ChallengeRequired',
        challenge
    });
    resolve();
}

async function loginWithPool(req, res, role) {
    const { email, password } = req.body;
    const cfg = roleConfig[role];
    const userPool = cfg.pool;

    const authParams = {
        Username: email,
        Password: password
    };

    if (cfg && cfg.clientSecret) {
        try {
            const secretHash = crypto
                .createHmac('sha256', cfg.clientSecret)
                .update(email + cfg.clientId)
                .digest('base64');
            authParams.SecretHash = secretHash;
        } catch (e) {
            // if secret hash computation fails, continue without it and let Cognito return a clear error
        }
    }

    const authenticationDetails = new AuthenticationDetails(authParams);

    const cognitoUser = new CognitoUser({
        Username: email,
        Pool: userPool
    });

    return new Promise((resolve) => {
        const handleMfaSetup = () => sendChallengeRequired(res, resolve, 'MFA_SETUP');
        const handleMfaRequired = () => sendChallengeRequired(res, resolve, 'SOFTWARE_TOKEN_MFA');
        const handleSelectMfaType = () => sendChallengeRequired(res, resolve, 'SELECT_MFA_TYPE');
        const handleTotpRequired = () => sendChallengeRequired(res, resolve, 'SOFTWARE_TOKEN_MFA');

        cognitoUser.authenticateUser(authenticationDetails, {
            onSuccess: async (result) => {
                try {
                    const idToken = result.getIdToken().getJwtToken();
                    const claims = jwt.decode(idToken) || {};
                    const user = await upsertUserFromClaims({
                        email: claims.email || email,
                        fullName: claims.name || claims['cognito:username'] || email.split('@')[0],
                        role,
                        societyName: claims['custom:society_name'] || null,
                        cognitoSub: claims.sub
                    });

                    res.status(200).json({
                        success: true,
                        message: 'Login successful',
                        role,
                        user,
                        accessToken: result.getAccessToken().getJwtToken(),
                        idToken,
                        refreshToken: result.getRefreshToken().getToken()
                    });
                } catch (error) {
                    res.status(500).json({ success: false, error: error.message });
                } finally {
                    resolve();
                }
            },
            newPasswordRequired: (userAttributes) => {
                // User must set a permanent password on first login
                // Use the same password they provided, or generate a default
                const newAttr = { name: email.split('@')[0] };
                cognitoUser.completeNewPasswordChallenge(password, newAttr, {
                    onSuccess: async (result) => {
                        try {
                            const idToken = result.getIdToken().getJwtToken();
                            const claims = jwt.decode(idToken) || {};
                            const user = await upsertUserFromClaims({
                                email: claims.email || email,
                                fullName: claims.name || claims['cognito:username'] || email.split('@')[0],
                                role,
                                societyName: claims['custom:society_name'] || null,
                                cognitoSub: claims.sub
                            });

                            res.status(200).json({
                                success: true,
                                message: 'Login successful (password updated)',
                                role,
                                user,
                                accessToken: result.getAccessToken().getJwtToken(),
                                idToken,
                                refreshToken: result.getRefreshToken().getToken()
                            });
                        } catch (error) {
                            res.status(500).json({ success: false, error: error.message });
                        } finally {
                            resolve();
                        }
                    },
                    onFailure: (err) => {
                        const mapped = mapCognitoError(err);
                        res.status(mapped.statusCode).json({
                            success: false,
                            error: 'Password setup failed: ' + mapped.message,
                            errorCode: mapped.code
                        });
                        resolve();
                    },
                    mfaSetup: handleMfaSetup,
                    mfaRequired: handleMfaRequired,
                    selectMFAType: handleSelectMfaType,
                    totpRequired: handleTotpRequired
                });
            },
            mfaSetup: handleMfaSetup,
            mfaRequired: handleMfaRequired,
            selectMFAType: handleSelectMfaType,
            totpRequired: handleTotpRequired,
            onFailure: (err) => {
                const mapped = mapCognitoError(err);
                res.status(mapped.statusCode).json({
                    success: false,
                    error: mapped.message,
                    errorCode: mapped.code
                });
                resolve();
            }
        });
    });
}

exports.studentSignup = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const attributeList = [
            new CognitoUserAttribute({ Name: 'name', Value: name }),
            new CognitoUserAttribute({ Name: 'email', Value: email })
        ];

        getPool('student').signUp(email, password, attributeList, null, async (err, result) => {
            if (err) {
                return res.status(400).json({ success: false, error: err.message });
            }

            await upsertUserFromClaims({
                email,
                fullName: name,
                role: 'student',
                cognitoSub: result.userSub
            });

            return res.status(201).json({
                success: true,
                message: 'Student registered successfully',
                user: result.user.getUsername(),
                userSub: result.userSub
            });
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.studentLogin = async (req, res) => loginWithPool(req, res, 'student');
exports.societyLogin = async (req, res) => loginWithPool(req, res, 'society');
exports.adminLogin = async (req, res) => loginWithPool(req, res, 'admin');

exports.confirmStudentSignup = async (req, res) => {
    try {
        const { email, code } = req.body;

        if (!email || !code) {
            return res.status(400).json({
                success: false,
                error: 'email and code are required'
            });
        }

        const cognitoUser = new CognitoUser({
            Username: email,
            Pool: getPool('student')
        });

        cognitoUser.confirmRegistration(code, true, (err) => {
            if (err) {
                const mapped = mapCognitoError(err);
                return res.status(mapped.statusCode).json({
                    success: false,
                    error: mapped.message,
                    errorCode: mapped.code
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Student account confirmed successfully'
            });
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.resendStudentConfirmationCode = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                error: 'email is required'
            });
        }

        const cognitoUser = new CognitoUser({
            Username: email,
            Pool: getPool('student')
        });

        cognitoUser.resendConfirmationCode((err) => {
            if (err) {
                const mapped = mapCognitoError(err);
                return res.status(mapped.statusCode).json({
                    success: false,
                    error: mapped.message,
                    errorCode: mapped.code
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Confirmation code sent'
            });
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};

exports.getCurrentUser = async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM users WHERE cognito_sub = $1 OR email = $2 LIMIT 1',
            [req.user.sub, req.user.email]
        );

        res.json({
            success: true,
            user: result.rows[0] || {
                email: req.user.email,
                full_name: req.user.name || req.user.email,
                role: req.user.role,
                cognito_sub: req.user.sub
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
};
