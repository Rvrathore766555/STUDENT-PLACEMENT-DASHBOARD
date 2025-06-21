const mongoose = require("mongoose");

const placementSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [3, 'Name must be at least 3 characters long'],
        maxlength: [30, 'Name cannot exceed 30 characters'],
        match: [/^[A-Za-z\s]+$/, 'Name can only contain letters and spaces'],
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        trim: true,
        match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Invalid email format'],
    },
    phoneNo: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true,
        match: [/^[6-9]\d{9}$/, 'Phone number must be a valid 10-digit Indian number starting with 6-9'],
    },
    batch: {
        type: Number,
        required: [true, 'Batch year is required'],
        min: [2000, 'Batch year must be 2000 or later'],
        max: [2030, 'Batch year cannot be later than 2030'],
    },
    startYear: {
        type: Number,
        required: [true, 'Start year is required'],
        min: [2000, 'Start year must be 2000 or later'],
        max: [2030, 'Start year cannot be later than 2030'],
    },
    endYear: {
        type: Number,
        required: [true, 'End year is required'],
        min: [2000, 'End year must be 2000 or later'],
        max: [2030, 'End year cannot be later than 2030'],
        validate: {
            validator: function (value) {
                return value > this.startYear;
            },
            message: 'End year must be after start year',
        },
    },
    courseName: {
        type: String,
        required: [true, 'Course name is required'],
        trim: true,
        minlength: [3, 'Course name must be at least 3 characters long'],
        maxlength: [64, 'Course name cannot exceed 64 characters'],
        match: [/^[A-Za-z\s]+$/, 'Course name can only contain letters and spaces'],
    },
    skills: {
        type: [String],
        required: [true, 'At least one skill is required'],
        validate: {
            validator: function (skills) {
                if (!Array.isArray(skills) || skills.length === 0) return false;
                return skills.every(skill =>
                    typeof skill === 'string' &&
                    /^[A-Za-z][A-Za-z\s.]{0,49}$/.test(skill.trim())
                );
            },
            message: 'Each skill must be 1-50 characters long and contain only letters, spaces, and dots',
        },
    },
    resume: {
        type: String,
        required: [true, 'Resume is required'],
    },
    hrRound: {
        type: String,
        required: [true, 'HR Round is required'],
        enum: ['Yes', 'No'],
    },
    techRound: {
        type: String,
        required: [true, 'Technical Round is required'],
        enum: ['Yes', 'No'],
    },
    alignedInternship: {
        type: String,
        required: [true, 'Internship is required'],
        trim: true,
        minlength: [3, 'Internship must be at least 3 characters long'],
        maxlength: [64, 'Internship cannot exceed 64 characters'],
        match: [/^[A-Za-z\s]+$/, 'Internship can only contain letters and spaces'],
    },
    companyName: {
        type: String,
        required: [true, 'Company name is required'],
        trim: true,
        minlength: [3, 'Company name must be at least 3 characters long'],
        maxlength: [30, 'Company name cannot exceed 30 characters'],
        match: [/^[A-Za-z\s]+$/, 'Company name can only contain letters and spaces'],
    },
    domain: {
        type: String,
        required: [true, 'Domain is required'],
        trim: true,
        minlength: [3, 'Domain must be at least 3 characters long'],
        maxlength: [64, 'Domain cannot exceed 64 characters'],
        match: [/^[A-Za-z\s]+$/, 'Domain can only contain letters and spaces'],
    },
    hrContact: {
        type: String,
        trim: true,
        match: [/^[6-9]\d{9}$/, 'HR contact must be a valid 10-digit Indian number starting with 6-9'],
        default: null,
    },
    internshipstartdate: {
        type: String,
        required: [true, 'Start date is required'],
        match: [
            /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
            'Start date must be in DD/MM/YYYY format',
        ],
    },
    internshipenddate: {
        type: String,
        required: [true, 'End date is required'],
        match: [
            /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
            'End date must be in DD/MM/YYYY format',
        ],
    },
    internshipCompletionDate: {
        type: String,
        required: [true, 'Internship completion date is required'],
        match: [
            /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
            'Internship completion date must be in DD/MM/YYYY format',
        ],
    },
    performance: {
        type: String,
        enum: ["Good", "Excellent"],
        required: [true, 'Performance rating is required'],
    },
    projectsDone: {
        type: Number,
        required: [true, 'Projects done is required'],
        min: [0, 'Projects done must be at least 0'],
        max: [50, 'Projects done cannot exceed 50'],
    },
    callResponse: {
        type: String,
        required: [true, 'Call response is required'],
        enum: ["Positive", "Negative", "Not Picked", "Not Interested"],
        trim: true,
    },
    batchname: {
        type: String,
        required: [true, 'Batch name is required'],
        trim: true,
        minlength: [1, 'Batch name must be at least 1 character long'],
        maxlength: [30, 'Batch name cannot exceed 30 characters'],
        enum: ['1-Year Diploma', 'Specialization'],
    },
    company: {
        type: String,
        required: [true, 'Company is required'],
        trim: true,
        minlength: [3, 'Company must be at least 3 characters long'],
        maxlength: [30, 'Company cannot exceed 30 characters'],
        match: [/^[A-Za-z\s]+$/, 'Company can only contain letters and spaces'],
        enum: ['ASD Academy', 'ASD Cyber Security'],
    },
    interviewCount: {
        type: Number,
        required: [true, 'Interview count is required'],
        min: [0, 'Interview count must be a non-negative integer'],
    },
    date: {
        type: String,
        match: [/^(0[1-9]|[12][0-9]|3[01])-(0[1-9]|1[0-2])-[0-9]{4}$/, 'Date must be in DD-MM-YYYY format'],
    },
    time: {
        type: String,
        match: [/^([1-9]|1[0-2]):[0-5][0-9] (AM|PM)$/, 'Time must be in HH:MM AM/PM format'],
    },
    remark: {
        type: String,
        trim: true,
    },
}, { timestamps: true });

// Pre-save validation for dates
placementSchema.pre("save", function(next) {
    if (this.endYear <= this.startYear) {
        return next(new Error("End year must be greater than start year"));
    }

    const [startDay, startMonth, startYear] = this.internshipstartdate.split("/").map(Number);
    const [endDay, endMonth, endYear] = this.internshipenddate.split("/").map(Number);

    const startDate = new Date(startYear, startMonth - 1, startDay);
    const endDate = new Date(endYear, endMonth - 1, endDay);

    if (isNaN(startDate) || isNaN(endDate)) {
        return next(new Error("Invalid date format"));
    }

    if (endDate <= startDate) {
        return next(new Error("End date must be greater than start date"));
    }

    if (this.internshipCompletionDate) {
        const [compDay, compMonth, compYear] = this.internshipCompletionDate.split("/").map(Number);
        const completionDate = new Date(compYear, compMonth - 1, compDay);

        if (isNaN(completionDate)) {
            return next(new Error("Invalid internship completion date format"));
        }

        if (completionDate < startDate) {
            return next(new Error("Internship completion date cannot be before start date"));
        }
    }

    next();
});

module.exports = mongoose.model("final", placementSchema);