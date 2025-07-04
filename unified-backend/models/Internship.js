import mongoose from "mongoose";

const internshipSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    minlength: [3, "Name must be at least 3 characters long"],
    maxlength: [30, "Name cannot exceed 30 characters"],
    match: [/^[A-Za-z\s]+$/, "Name can only contain letters and spaces"],
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Invalid email format"],
  },
  phoneCountryCode: {
    type: String,
    required: [true, "Phone country code is required"],
    match: [/^\+\d{1,4}$/, "Invalid phone country code format"],
  },
  phoneNo: {
    type: String,
    required: [true, "Phone number is required"],
    match: [/^\d{9,11}$/, "Phone number must be 9-11 digits"],
  },
  batch: {
    type: Number,
    required: [true, "Batch year is required"],
    min: [2000, "Batch year must be 2000 or later"],
    max: [2030, "Batch year cannot be later than 2030"],
  },
  startYear: {
    type: Number,
    required: [true, "Start year is required"],
    min: [2000, "Start year must be 2000 or later"],
    max: [2030, "Start year cannot be later than 2030"],
  },
  endYear: {
    type: Number,
    required: [true, "End year is required"],
    min: [2000, "End year must be 2000 or later"],
    max: [2030, "End year cannot be later than 2030"],
    validate: {
      validator: function (value) {
        return value > this.startYear;
      },
      message: "End year must be after start year",
    },
  },
  courseName: {
    type: String,
    required: [true, "Course name is required"],
    minlength: [3, "Course name must be at least 3 characters long"],
    maxlength: [64, "Course name cannot exceed 64 characters"],
    match: [/^[A-Za-z\s]+$/, "Course name can only contain letters and spaces"],
  },
  skills: {
    type: [String],
    required: [true, "At least one skill is required"],
    validate: {
      validator: function (skills) {
        if (!Array.isArray(skills) || skills.length === 0) return false;
        return skills.every(
          (skill) =>
            typeof skill === "string" &&
            /^[A-Za-z][A-Za-z\s.]{0,49}$/.test(skill.trim())
        );
      },
      message:
        "Each skill must be 1-50 characters long and contain only letters, spaces, and dots",
    },
  },
  resume: {
    type: String,
    required: [true, "Resume is required"],
  },
  hrRound: {
    type: String,
    required: [true, "HR Round is required"],
    enum: ["Yes", "No"],
  },
  techRound: {
    type: String,
    required: [true, "Technical Round is required"],
    enum: ["Yes", "No"],
  },
  alignedInternship: {
    type: String,
    required: [true, "Internship is required"],
    minlength: [3, "Internship must be at least 3 characters long"],
    maxlength: [64, "Internship cannot exceed 64 characters"],
    match: [/^[A-Za-z\s]+$/, "Internship can only contain letters and spaces"],
  },
  companyName: {
    type: String,
    required: [true, "Company name is required"],
    minlength: [3, "Company name must be at least 3 characters long"],
    maxlength: [30, "Company name cannot exceed 30 characters"],
    match: [
      /^[A-Za-z\s]+$/,
      "Company name can only contain letters and spaces",
    ],
  },
  domain: {
    type: String,
    required: [true, "Domain is required"],
    minlength: [3, "Domain must be at least 3 characters long"],
    maxlength: [64, "Domain cannot exceed 64 characters"],
    match: [/^[A-Za-z\s]+$/, "Domain can only contain letters and spaces"],
  },
  hrCountryCode: {
    type: String,
    match: [/^\+\d{1,4}$/, "Invalid HR country code format"],
    default: null,
  },
  hrContact: {
    type: String,
    match: [/^\d{9,11}$/, "HR contact must be 9-11 digits"],
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Internship = mongoose.model("Internship", internshipSchema);

export default Internship;
