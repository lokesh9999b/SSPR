import dotenv from 'dotenv';
dotenv.config();

export const config = {
    // Server configuration
    port: process.env.PORT || 3000,
    nodeEnv: process.env.NODE_ENV || 'development',

    // Database configuration
    database: {
        // Changed from DB_SERVER to DB_HOST
        server: process.env.DB_HOST, 
        port: parseInt(process.env.DB_PORT || '1433', 10),

        database: process.env.DB_NAME ,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        options: {
            encrypt: true,
            trustServerCertificate: true
        }
    },

    // Azure AD configuration
    // azure: {
    //     tenantId: process.env.AZURE_TENANT_ID,
    //     clientId: process.env.AZURE_CLIENT_ID,
    //     clientSecret: process.env.AZURE_CLIENT_SECRET,
    //     authority: process.env.AZURE_AUTHORITY,
    //     scopes: ['https://graph.microsoft.com/.default']
    // },

    // JWT configuration
    jwt: {
        secret: process.env.JWT_SECRET || 'your-secret-key',
        expiresIn: '1h'
    }
};