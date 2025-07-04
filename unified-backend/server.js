const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const studentRoutes = require("./routes/studentRoutes");
const performanceRoutes = require("./routes/performanceRoutes");
const internshipRoutes = require("./routes/internshipRoutes");
const placementRoutes = require("./routes/placementRoutes");
const roleRoutes = require("./routes/roleRoutes");
const permissionRoutes = require("./routes/permissionRoutes");
const finialRoutes = require("./routes/finialRoutes");
const errorHandler = require("./middleware/errorHandler");
const helmet = require("helmet");
const path = require("path");
const tokenManager = require("./utils/tokenManager");
const Permission = require("./models/Permission");

dotenv.config();

const app = express();

tokenManager.clearTokens();

if (!process.env.MONGO_URI) {
    console.error("❌ MONGO_URI is not defined in .env file");
    process.exit(1);
}

connectDB();

const seedPermissions = async() => {
    const modules = [
        "StudentDetail",
        "StudentOnboard",
        "Performance",
        "PlacementDetail",
        "FinalRecord",
        "Role",
        "Permission"
    ];
    const actions = ["Create", "Delete", "Update", "View"];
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

seedPermissions().catch(console.error);

const limiter = rateLimit({
    windowMs: process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000,
    max: process.env.RATE_LIMIT_MAX || 100,
    message: "Too many requests, please try again later.",
});
app.use(limiter);

app.use(
    cors({
        origin: ["http://localhost:5173", "http://localhost:5174", "http://localhost:5000"],
        methods: ["GET", "POST", "PATCH", "OPTIONS", "DELETE", "PUT"],
        allowedHeaders: ["Content-Type", "Authorization"],
        credentials: true,
    })
);

app.use(express.json());
app.use(helmet());

app.use("/uploads", express.static(path.join(__dirname, "Uploads")));

app.use("/api/students", studentRoutes);
app.use("/api/performance", performanceRoutes);
app.use("/api/internships", internshipRoutes);
app.use("/api/placements", placementRoutes);
app.use("/api/finials", finialRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/permissions", permissionRoutes);

// Login Endpoint
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ success: false, error: "Username and password are required" });
    }
    // Mock user (replace with database query)
    const user = { id: 1, username };
    const accessToken = tokenManager.generateAccessToken(user);
    const refreshToken = tokenManager.generateRefreshToken(user);
    // TODO: Store refreshToken in database or secure storage (e.g., MongoDB)
    res.json({ success: true, accessToken, refreshToken });
});

// Refresh Token Endpoint
app.post('/refresh-token', (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
        return res.status(400).json({ success: false, error: "Refresh token is required" });
    }

    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET);
        // TODO: Validate refreshToken against stored value in database
        const user = { id: decoded.id, username: decoded.username };
        const newAccessToken = tokenManager.generateAccessToken(user);
        res.json({ success: true, accessToken: newAccessToken });
    } catch (error) {
        console.error("Refresh token verification failed:", error.message);
        return res.status(401).json({ success: false, error: "Invalid or expired refresh token" });
    }
});

app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        error: `Route not found: ${req.originalUrl}`,
    });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚖 Server running on port ${PORT}`);
});