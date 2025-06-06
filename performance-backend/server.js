const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const performanceRoutes = require("./routes/performanceRoutes");
const errorHandler = require("./middleware/errorHandler");

dotenv.config();

const app = express();

// Validate environment variables
if (!process.env.PERFORMANCE_MONGO_URI) {
    console.error("❌ PERFORMANCE_MONGO_URI is not defined in .env file");
    process.exit(1);
}

// Connect to MongoDB
connectDB();

// Rate limiting
const limiter = rateLimit({
    windowMs: process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000,
    max: process.env.RATE_LIMIT_MAX || 100,
    message: "Too many requests, please try again later.",
});
app.use(limiter);

// CORS setup
app.use(
    cors({
        origin: ["http://localhost:5173", "http://localhost:5174"],
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        credentials: true,
    })
);

app.use(express.json());

// Routes
app.use("/api/performance", performanceRoutes);

// Error handling
app.use(errorHandler);

const PORT = process.env.PERFORMANCE_PORT || 5002;

app.listen(PORT, () => {
    console.log(`🚖 Performance Server running on port ${PORT}`);
});