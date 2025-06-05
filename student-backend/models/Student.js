const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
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
      type: Number,
      required: [true, "Please provide a start year"],
      min: [2000, "Start year cannot be before 2000"],
      max: [2025, "Start year cannot be after 2025"],
    },
    endYear: {
      type: Number,
      required: [true, "End year"],
      min: [2000, "End year cannot be before 2000"],
      max: [2025, "End year cannot be after 2025"],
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
  },
  { timestamps: true }
);

// Validate endYear is greater than startYear
studentSchema.pre("save", function (next) {
  if (this.endYear <= this.startYear) {
    return next(new Error("End year must be greater than start year"));
  }
  next();
});

module.exports = mongoose.model("Student", studentSchema);