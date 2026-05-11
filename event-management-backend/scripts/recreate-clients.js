require('dotenv').config();
const AWS = require('aws-sdk');

const cognitoIdp = new AWS.CognitoIdentityServiceProvider({
    region: process.env.AWS_REGION
});

async function recreateClientWithoutSecret(poolId, poolName) {
    try {
        console.log(`\n=== ${poolName} Pool ===`);
        
        // List existing clients
        const listResult = await cognitoIdp.listUserPoolClients({
            UserPoolId: poolId.trim(),
            MaxResults: 60
        }).promise();

        const existingClients = listResult.UserPoolClients || [];
        console.log(`Found ${existingClients.length} app client(s)`);

        // Delete old clients
        for (const client of existingClients) {
            console.log(`Deleting old client: ${client.ClientName} (${client.ClientId})`);
            await cognitoIdp.deleteUserPoolClient({
                UserPoolId: poolId.trim(),
                ClientId: client.ClientId
            }).promise();
        }

        // Create new client without secret
        console.log(`Creating new app client for ${poolName}...`);
        const createResult = await cognitoIdp.createUserPoolClient({
            UserPoolId: poolId.trim(),
            ClientName: `${poolName}-public-client`,
            ExplicitAuthFlows: [
                'ALLOW_USER_SRP_AUTH',
                'ALLOW_USER_PASSWORD_AUTH',
                'ALLOW_REFRESH_TOKEN_AUTH'
            ],
            GenerateSecret: false,
            PreventUserExistenceErrors: 'ENABLED'
        }).promise();

        console.log(`✓ New client created: ${createResult.UserPoolClient.ClientId}`);
        return createResult.UserPoolClient.ClientId;

    } catch (error) {
        console.error(`✗ Error for ${poolName}:`, error.message);
        throw error;
    }
}

async function main() {
    try {
        const societyClientId = await recreateClientWithoutSecret(
            process.env.SOCIETY_USER_POOL_ID,
            'Society'
        );

        const adminClientId = await recreateClientWithoutSecret(
            process.env.ADMIN_USER_POOL_ID,
            'Admin'
        );

        console.log('\n=== Update your .env with these values ===');
        console.log(`SOCIETY_APP_CLIENT_ID=${societyClientId}`);
        console.log(`ADMIN_APP_CLIENT_ID=${adminClientId}`);
        console.log('\nNo need to set SOCIETY_APP_CLIENT_SECRET or ADMIN_APP_CLIENT_SECRET');
        console.log('(These clients have no secret)');

    } catch (error) {
        console.error('Fatal error:', error.message);
        process.exit(1);
    }
}

main();
