const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const roleSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Role name is required"],
        unique: true,
        trim: true,
        lowercase: true, // Ensure name is stored in lowercase
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        trim: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        minlength: [6, "Password must be at least 6 characters long"],
    },
    status: {
        type: String,
        enum: ["active", "inactive"],
        default: "active",
    },
    permissions: {
        type: Object,
        default: {},
    },
}, { timestamps: true });

// Password hashing before saving
roleSchema.pre("save", async function(next) {
    if (!this.password) {
        return next(new Error("Password is required"));
    }
    if (this.isModified("password")) {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        console.log("Hashed password for role:", this.email); // Debugging log
    }
    next();
});

// Method to compare passwords
roleSchema.methods.comparePassword = async function(password) {
    const isMatch = await bcrypt.compare(password, this.password);
    console.log("Comparing password for email:", this.email, "Match:", isMatch); // Debugging log
    return isMatch;
};

module.exports = mongoose.model("Role", roleSchema);