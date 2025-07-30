// server.js
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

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

app.use(express.json());
app.use(helmet());
app.use('/uploads', express.static(path.join(__dirname, 'Uploads')));

// Configure CORS for production and development
const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5000',
    'https://placement.asdacademy.in' // Add production frontend origin
];
app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS', 'DELETE', 'PUT'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 200 // Some legacy browsers (IE11) choke on 204
}));

// Mount all routes
app.use('/api/students', studentRoutes);
app.use('/api/performance', performanceRoutes);
app.use('/api/internships', internshipRoutes);
app.use('/api/placements', placementRoutes);
app.use('/api/finials', finialRoutes);
app.use('/api/roles', roleRoutes);
app.use('/api/permissions', permissionRoutes);

// 404 Handler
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