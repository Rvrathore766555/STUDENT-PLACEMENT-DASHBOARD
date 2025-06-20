const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const studentRoutes = require("./routes/studentRoutes");
const performanceRoutes = require("./routes/performanceRoutes");
const internshipRoutes = require("./routes/internshipRoutes");
const placementRoutes = require("./routes/placementRoutes");
const finialRoutes = require("./routes/finialRoutes");
const adminRoutes = require("./routes/adminRoutes");
const roleRoutes = require("./routes/roleRoutes");
const permissionRoutes = require("./routes/permissionRoutes");
const errorHandler = require("./middleware/errorHandler");
const helmet = require("helmet");
const path = require("path");
const tokenManager = require("./utils/tokenManager");
const Permission = require("./models/Permission");

dotenv.config();

const app = express();

// Clear all tokens on server startup
tokenManager.clearTokens();

if (!process.env.MONGO_URI) {
    console.error("❌ MONGO_URI is not defined in .env file");
    process.exit(1);
}

connectDB();

// Seed initial permissions on startup
const seedPermissions = async () => {
  const modules = [
    "StudentDetail",
    "StudentOnboard",
    "Performance",
    "PlacementDetails",
    "FinalRecord",
    "Role"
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

// API Routes
app.use("/api/students", studentRoutes);
app.use("/api/performance", performanceRoutes);
app.use("/api/internships", internshipRoutes);
app.use("/api/placements", placementRoutes);
app.use("/api/finials", finialRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/roles", roleRoutes);
app.use("/api/permissions", permissionRoutes);

// 404 Handler
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        error: `Route not found: ${req.originalUrl}`,
    });
});

// Error Handler Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`🚖 Server running on port ${PORT}`);
});