import sql from 'mssql';
import { config } from './config'; // Assuming your main config is exported from here

// --- Add this validation block ---
// Check if required database environment variables are set
if (!config.database.server || !config.database.user || !config.database.password || !config.database.database) {
    throw new Error('Database configuration is incomplete. Check your .env file for DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME.');
}
// ---------------------------------

// Create the configuration object for the mssql library
const sqlConfig: sql.config = {
    user: config.database.user,
    password: config.database.password,
    database: config.database.database,
    server: config.database.server,
    port: config.database.port, // Make sure port is in your main config
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    },
    options: {
        encrypt: config.database.options.encrypt,
        trustServerCertificate: config.database.options.trustServerCertificate
    }
};

// Create the connection pool
export const pool = new sql.ConnectionPool(sqlConfig);

export const connectDB = async () => {
    try {
        await pool.connect();
        console.log('Database connection successful.');
    } catch (err) {
        console.error('Database connection failed:', err);
        // Exit process with failure
        process.exit(1);
    }
};