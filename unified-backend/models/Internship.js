const mongoose = require("mongoose");

const internshipSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    minlength: 3,
    maxlength: 50,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email format"],
  },
  phoneNo: {
    type: String,
    required: true,
    trim: true,
    match: [/^\d{10}$/, "Phone number must be exactly 10 digits"],
  },
  batch: {
    type: Number,
    required: true,
  },
  startYear: {
    type: Number,
    required: true,
    min: 2000,
    max: 2030,
  },
  endYear: {
    type: Number,
    required: true,
    min: 2000,
    max: 2030,
  },
  courseName: {
    type: String,
    required: true,
    trim: true,
  },
  skills: {
    type: [String],
    required: true,
    validate: {
      validator: (skills) => skills.length > 0,
      message: "At least one skill is required",
    },
  },
  resume: {
    type: String,
    required: true,
  },
  hrRound: {
    type: String,
    enum: ["Yes", "No"],
    required: true,
  },
  techRound: {
    type: String,
    enum: ["Yes", "No"],
    required: true,
  },
  alignedInternship: {
    type: String,
    required: true,
    trim: true,
  },
  companyName: {
    type: String,
    required: true,
    trim: true,
  },
  domain: {
    type: String,
    required: true,
    trim: true,
  },
  hrContact: {
    type: String,
    trim: true,
    validate: {
      validator: (value) => !value || /^\d{10}$/.test(value),
      message: "HR contact must be a 10-digit number if provided",
    },
  },
}, { timestamps: true });

// Validate endYear is greater than startYear
internshipSchema.pre("save", function (next) {
  if (this.endYear <= this.startYear) {
    return next(new Error("End year must be greater than start year"));
  }
  next();
});

module.exports = mongoose.model("Internship", internshipSchema);