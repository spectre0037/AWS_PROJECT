const AmazonCognitoIdentity = require('amazon-cognito-identity-js');

const region = process.env.AWS_REGION || 'us-east-1';

function readEnv(name) {
    return (process.env[name] || '').trim();
}

function readOptionalEnv(name) {
    const v = process.env[name];
    return v ? v.trim() : null;
}

function validatePoolId(name, value) {
    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }

    if (!/^[\w-]+_[A-Za-z0-9]+$/.test(value)) {
        throw new Error(`Invalid Cognito User Pool ID in ${name}: ${value}`);
    }
}

function validateClientId(name, value) {
    if (!value) {
        throw new Error(`Missing required environment variable: ${name}`);
    }

    if (!/^[A-Za-z0-9_]+$/.test(value)) {
        throw new Error(
            `Invalid Cognito App Client ID in ${name}: ${value}. Use the App client ID from Cognito User Pool -> App integration -> App clients.`
        );
    }
}

function buildIssuer(poolId) {
    return `https://cognito-idp.${region}.amazonaws.com/${poolId}`;
}

const studentPoolData = {
    UserPoolId: readEnv('STUDENT_USER_POOL_ID'),
    ClientId: readEnv('STUDENT_APP_CLIENT_ID')
};

const studentClientSecret = readOptionalEnv('STUDENT_APP_CLIENT_SECRET');

const societyPoolData = {
    UserPoolId: readEnv('SOCIETY_USER_POOL_ID'),
    ClientId: readEnv('SOCIETY_APP_CLIENT_ID')
};

const societyClientSecret = readOptionalEnv('SOCIETY_APP_CLIENT_SECRET');

const adminPoolData = {
    UserPoolId: readEnv('ADMIN_USER_POOL_ID'),
    ClientId: readEnv('ADMIN_APP_CLIENT_ID')
};

const adminClientSecret = readOptionalEnv('ADMIN_APP_CLIENT_SECRET');

validatePoolId('STUDENT_USER_POOL_ID', studentPoolData.UserPoolId);
validateClientId('STUDENT_APP_CLIENT_ID', studentPoolData.ClientId);

validatePoolId('SOCIETY_USER_POOL_ID', societyPoolData.UserPoolId);
validateClientId('SOCIETY_APP_CLIENT_ID', societyPoolData.ClientId);

validatePoolId('ADMIN_USER_POOL_ID', adminPoolData.UserPoolId);
validateClientId('ADMIN_APP_CLIENT_ID', adminPoolData.ClientId);

const studentPool = new AmazonCognitoIdentity.CognitoUserPool(studentPoolData);
const societyPool = new AmazonCognitoIdentity.CognitoUserPool(societyPoolData);
const adminPool = new AmazonCognitoIdentity.CognitoUserPool(adminPoolData);

const roleConfig = {
    student: {
        pool: studentPool,
        poolData: studentPoolData,
        issuer: buildIssuer(studentPoolData.UserPoolId),
        clientId: studentPoolData.ClientId,
        clientSecret: studentClientSecret
    },
    society: {
        pool: societyPool,
        poolData: societyPoolData,
        issuer: buildIssuer(societyPoolData.UserPoolId),
        clientId: societyPoolData.ClientId,
        clientSecret: societyClientSecret
    },
    admin: {
        pool: adminPool,
        poolData: adminPoolData,
        issuer: buildIssuer(adminPoolData.UserPoolId),
        clientId: adminPoolData.ClientId,
        clientSecret: adminClientSecret
    }
};

function getRoleByIssuer(issuer) {
    return Object.entries(roleConfig).find(([, config]) => config.issuer === issuer)?.[0] || null;
}

module.exports = {
    studentPool,
    societyPool,
    adminPool,
    roleConfig,
    getRoleByIssuer
};