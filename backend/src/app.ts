import express from 'express';
import cors from 'cors';
import { config } from './config/config';
import { connectDB } from './config/database';
import authRoutes from './routes/authRoutes';
import { userRoutes } from './routes/userRoutes';
import { errorHandler } from './middlewares/errorHandler';
import dotenv from 'dotenv';
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// Error handling
app.use(errorHandler);

// Start server
const startServer = async () => {
    try {
        // Connect to database
        await connectDB();

        // Start listening
        app.listen(config.port, () => {
            console.log(`Server running on port ${config.port}`);
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
