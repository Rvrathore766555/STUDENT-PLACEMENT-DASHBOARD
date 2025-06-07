const mongoose = require("mongoose");

const performanceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 50,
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
    internshipstartdate: {
      type: String,
      required: true,
      match: [
        /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
        "Start date must be in DD/MM/YYYY format",
      ],
    },
    internshipenddate: {
      type: String,
      required: true,
      match: [
        /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
        "End date must be in DD/MM/YYYY format",
      ],
    },
    internshipCompletionDate: {
      type: String,
      match: [
        /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/[0-9]{4}$/,
        "Internship completion date must be in DD/MM/YYYY format",
      ],
    },
    performance: {
      type: String,
      enum: ["Average", "Good", "Excellent"],
    },
    projectsDone: {
      type: Number,
      min: [0, "Projects done cannot be less than 0"],
      max: [50, "Projects done cannot be more than 50"],
    },
  },
  { timestamps: true }
);

// Validate endYear is greater than startYear and internship dates
performanceSchema.pre("save", function (next) {
  // Validate endYear > startYear
  if (this.endYear <= this.startYear) {
    return next(new Error("End year must be greater than start year"));
  }

  // Validate internshipenddate > internshipstartdate
  const [startDay, startMonth, internshipstartdate] = this.internshipstartdate.split("/").map(Number);
  const [endDay, endMonth, internshipenddate] = this.internshipenddate.split("/").map(Number);

  const startDate = new Date(internshipstartdate, startMonth - 1, startDay);
  const endDate = new Date(internshipenddate, endMonth - 1, endDay);

  if (isNaN(startDate) || isNaN(endDate)) {
    return next(new Error("Invalid date format"));
  }

  if (endDate <= startDate) {
    return next(new Error("End date must be greater than start date"));
  }

  // Validate internshipCompletionDate if it exists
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

module.exports = mongoose.model("Performance", performanceSchema);