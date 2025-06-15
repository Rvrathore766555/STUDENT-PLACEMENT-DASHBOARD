const Role = require("../models/Role");
const jwt = require("jsonwebtoken");
const tokenManager = require("../utils/tokenManager");

// ✅ Admin Login Controller
const adminLogin = async(req, res) => {
    const { email, password } = req.body;

    try {
        console.log("Login attempt with email:", email); // Debugging log
        const role = await Role.findOne({ email: email.toLowerCase() });
        if (!role) {
            console.log("Role not found for email:", email); // Debugging log
            return res.status(400).json({ message: "Invalid email or password" });
        }

        console.log("Role found:", role); // Debugging log

        const isMatch = await role.comparePassword(password);
        if (!isMatch) {
            console.log("Password does not match for email:", email); // Debugging log
            return res.status(400).json({ message: "Invalid email or password" });
        }

        // Debug: Log the TOKEN_EXPIRY value
        console.log("TOKEN_EXPIRY from .env:", process.env.TOKEN_EXPIRY);

        // Ensure expiresIn is set correctly
        const expiresIn = process.env.TOKEN_EXPIRY ? parseInt(process.env.TOKEN_EXPIRY, 10) : "30m";
        console.log("expiresIn value:", expiresIn);

        const token = jwt.sign({ id: role._id, email: role.email },
            process.env.JWT_SECRET || "your_jwt_secret", { expiresIn }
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

        res.status(200).json({
            token,
            message: "Login successful",
            user: {
                id: role._id,
                email: role.email,
                role: {
                    id: role._id,
                    name: role.name,
                    permissions: role.permissions,
                },
            },
        });
    } catch (error) {
        console.error("Login error:", error.message); // Debugging log
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

// ✅ Refresh Token Controller
const refreshToken = async(req, res) => {
    try {
        const oldToken = req.headers.authorization.split(" ")[1];
        const roleId = req.user.id;

        console.log("Refreshing token for roleId:", roleId); // Debugging log

        const role = await Role.findById(roleId);
        if (!role) {
            return res.status(404).json({ message: "Role not found" });
        }

        // Debug: Log the TOKEN_EXPIRY value
        console.log("TOKEN_EXPIRY from .env:", process.env.TOKEN_EXPIRY);

        // Ensure expiresIn is set correctly
        const expiresIn = process.env.TOKEN_EXPIRY ? parseInt(process.env.TOKEN_EXPIRY, 10) : "30m";
        console.log("expiresIn value:", expiresIn);

        const newToken = jwt.sign({ id: role._id, email: role.email },
            process.env.JWT_SECRET || "your_jwt_secret", { expiresIn }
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