const mongoose = require("mongoose");

const roleSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is required"],
        trim: true,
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

module.exports = mongoose.model("Role", roleSchema);