const Admin = require("../models/Admin");
const Role = require("../models/Role");
const jwt = require("jsonwebtoken");
const tokenManager = require("../utils/tokenManager");

// ✅ Admin Login Controller
const adminLogin = async (req, res) => {
    const { email, password } = req.body;

    try {
        console.log("Login attempt with email:", email); // Debugging log

        // First, check Admin model
        let user = await Admin.findOne({ email: email.toLowerCase() });
        let userType = "admin";

        if (!user) {
            // If not found in Admin, check Role model
            user = await Role.findOne({ email: email.toLowerCase() });
            userType = "role";
            if (!user) {
                console.log("User not found in Admin or Role for email:", email); // Debugging log
                return res.status(400).json({ message: "Invalid email or password" });
            }
        }

        console.log(`${userType} found:`, user); // Debugging log

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            console.log("Password does not match for email:", email); // Debugging log
            return res.status(400).json({ message: "Invalid email or password" });
        }

        // Debug: Log the TOKEN_EXPIRY value
        console.log("TOKEN_EXPIRY from .env:", process.env.TOKEN_EXPIRY);

        // Ensure expiresIn is set correctly
        const expiresIn = process.env.TOKEN_EXPIRY ? parseInt(process.env.TOKEN_EXPIRY, 10) : "30m";
        console.log("expiresIn value:", expiresIn);

        const token = jwt.sign(
            { id: user._id, email: user.email, userType },
            process.env.JWT_SECRET || "your_jwt_secret",
            { expiresIn }
        );

        // Debug: Log the generated token
        console.log("Generated Token:", token);

        // Debug: Manually verify the token to ensure it's valid
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET || "your_jwt_secret");
            console.log("Decoded Token:", decoded);
        } catch (error) {
            console.error("Token Verification Failed:", error.message);
        }

        tokenManager.addToken(token);

        // Prepare response based on user type
        const responseData = {
            token,
            message: "Login successful",
            user: {
                id: user._id,
                email: user.email,
                userType,
            },
        };

        // Include role-specific data if user is a Role
        if (userType === "role") {
            responseData.user.role = {
                id: user._id,
                name: user.name,
                permissions: user.permissions,
            };
        }

        res.status(200).json(responseData);
    } catch (error) {
        console.error("Login error:", error.message); // Debugging log
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// ✅ Refresh Token Controller
const refreshToken = async (req, res) => {
    try {
        const oldToken = req.headers.authorization.split(" ")[1];
        const userId = req.user.id;
        const userType = req.user.userType;

        console.log("Refreshing token for userId:", userId, "userType:", userType); // Debugging log

        let user;
        if (userType === "admin") {
            user = await Admin.findById(userId);
        } else if (userType === "role") {
            user = await Role.findById(userId);
        }

        if (!user) {
            return res.status(404).json({ message: `${userType} not found` });
        }

        // Debug: Log the TOKEN_EXPIRY value
        console.log("TOKEN_EXPIRY from .env:", process.env.TOKEN_EXPIRY);

        // Ensure expiresIn is set correctly
        const expiresIn = process.env.TOKEN_EXPIRY ? parseInt(process.env.TOKEN_EXPIRY, 10) : "30m";
        console.log("expiresIn value:", expiresIn);

        const newToken = jwt.sign(
            { id: user._id, email: user.email, userType },
            process.env.JWT_SECRET || "your_jwt_secret",
            { expiresIn }
        );

        tokenManager.removeToken(oldToken);
        tokenManager.addToken(newToken);

        res.status(200).json({ token: newToken, message: "Session extended successfully" });
    } catch (error) {
        console.error("Refresh token error:", error.message); // Debugging log
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// Export the functions
module.exports = {
    adminLogin,
    refreshToken,
};