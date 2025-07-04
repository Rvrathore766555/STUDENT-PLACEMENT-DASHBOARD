import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import jwt from 'jsonwebtoken';

import connectDB from './config/db.js';
import studentRoutes from './routes/studentRoutes.js';
import performanceRoutes from './routes/performanceRoutes.js';
import internshipRoutes from './routes/internshipRoutes.js';
import placementRoutes from './routes/placementRoutes.js';
import roleRoutes from './routes/roleRoutes.js';
import permissionRoutes from './routes/permissionRoutes.js';
import finialRoutes from './routes/finialRoutes.js';
import errorHandler from './middleware/errorHandler.js';
import * as tokenManager from './utils/tokenManager.js';
import Permission from './models/Permission.js';

// Handle __dirname in ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const app = express();

tokenManager.clearTokens();

if (!process.env.MONGO_URI) {
    console.error("❌ MONGO_URI is not defined in .env file");
    process.exit(1);
}

connectDB();

const seedPermissions = async () => {
    const modules = [
        'StudentDetail',
        'StudentOnboard',
        'Performance',
        'PlacementDetail',
        'FinalRecord',
        'Role',
        'Permission',
    ];
    const actions = ['Create', 'Delete', 'Update', 'View'];

    for (const module of modules) {
        for (const action of actions) {
            const name = `${module}:${action}`;
            const description = `Permission to ${action.toLowerCase()} ${module}`;
            const existing = await Permission.findOne({ name });
            if (!existing) {
                await Permission.create({ name, description, resource: module, action });
            }
        }
    }
};

seedPermissions().catch(error => {
    console.error("Permission seeding failed:", error.message);
});

const limiter = rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: Number(process.env.RATE_LIMIT_MAX) || 100,
    message: "Too many requests, please try again later.",
});
app.use(limiter);

app.use(
    cors({
        origin: [
            'http://localhost:5173',
            'http://localhost:5174',
            'http://localhost:5000',
        ],
        methods: ['GET', 'POST', 'PATCH', 'OPTIONS', 'DELETE', 'PUT'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
    })
);

app.use(express.json());
app.use(helmet());
app.use('/uploads', express.static(path.join(__dirname, 'Uploads')));

app.use('/api/students', studentRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/placements', placementRoutes);
app.use('/api/finials', finialRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/permissions', permissionRoutes);

app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ success: false, error: 'Username and password are required' });
    }

    const user = { id: 1, username };
    const accessToken = tokenManager.generateAccessToken(user);
    const refreshToken = tokenManager.generateRefreshToken(user);

    res.json({ success: true, accessToken, refreshToken });
});

app.post('/refresh-token', (req, res) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        return res.status(400).json({ success: false, error: 'Refresh token is required' });
    }

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
        const user = { id: decoded.id, username: decoded.username };
        const newAccessToken = tokenManager.generateAccessToken(user);

        res.json({ success: true, accessToken: newAccessToken });
    } catch (error) {
        console.error('Refresh token verification failed:', error.message);
        res.status(401).json({ success: false, error: 'Invalid or expired refresh token' });
    }
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: `Route not found: ${req.originalUrl}`,
    });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
