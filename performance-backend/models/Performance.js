const mongoose = require("mongoose");

const performanceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please provide a name"],
        trim: true,
        maxlength: [50, "Name cannot be more than 50 characters"],
    },
    email: {
        type: String,
        required: [true, "Please provide an email"],
        match: [
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            "Please provide a valid email address",
        ],
        unique: true,
    },
    phone: {
        type: String,
        required: [true, "Please provide a phone number"],
        match: [/^\d{10}$/, "Phone number must be exactly 10 digits"],
    },
    startYear: {
        type: String,
        required: [true, "Please provide a start date"],
        match: [
            /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
            "Start date must be in DD/MM/YYYY format",
        ],
    },
    endYear: {
        type: String,
        required: [true, "Please provide an end date"],
        match: [
            /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
            "End date must be in DD/MM/YYYY format",
        ],
    },
    batch: {
        type: String,
        trim: true,
        maxlength: [50, "Batch cannot be more than 50 characters"],
    },
    course: {
        type: String,
        trim: true,
        maxlength: [100, "Course cannot be more than 100 characters"],
    },
    internship: {
        type: String,
        trim: true,
        maxlength: [100, "Internship cannot be more than 100 characters"],
    },
    company: {
        type: String,
        trim: true,
        maxlength: [100, "Company cannot be more than 100 characters"],
    },
    skills: {
        type: [String],
        default: [],
    },
    hrRound: {
        type: String,
        trim: true,
        maxlength: [100, "HR Round cannot be more than 100 characters"],
    },
    techRound: {
        type: String,
        trim: true,
        maxlength: [100, "Tech Round cannot be more than 100 characters"],
    },
    resume: {
        type: String,
        trim: true,
    },
    hrContact: {
        type: String,
        trim: true,
        maxlength: [100, "HR Contact cannot be more than 100 characters"],
    },
    domain: {
        type: String,
        trim: true,
        maxlength: [100, "Domain cannot be more than 100 characters"],
    },
    performance: {
        type: String,
        enum: ["Average", "Good", "Excellent"],
        default: "Average",
    },
    projectsDone: {
        type: Number,
        default: 0,
        min: [0, "Projects done cannot be less than 0"],
        max: [50, "Projects done cannot be more than 50"],
    },
}, { timestamps: true });

// Validate endYear is greater than startYear
performanceSchema.pre("save", function(next) {
    const [startDay, startMonth, startYear] = this.startYear.split("/").map(Number);
    const [endDay, endMonth, endYear] = this.endYear.split("/").map(Number);

    const startDate = new Date(startYear, startMonth - 1, startDay);
    const endDate = new Date(endYear, endMonth - 1, endDay);

    if (isNaN(startDate) || isNaN(endDate)) {
        return next(new Error("Invalid date format"));
    }

    if (endDate <= startDate) {
        return next(new Error("End date must be greater than start date"));
    }
    next();
});

module.exports = mongoose.model("Performance", performanceSchema);