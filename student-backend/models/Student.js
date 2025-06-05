const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    minlength: [1, "Name must be at least 1 character"],
    trim: true,
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email format"],
  },
  phone: {
    type: String,
    required: [true, "Phone number is required"],
    trim: true,
    match: [/^\d{10}$/, "Phone number must be exactly 10 digits"],
  },
  startYear: {
    type: Number,
    required: [true, "Start year is required"],
    min: [2000, "Start year must be 2000 or later"],
    max: [2030, "Start year cannot be after 2030"],
  },
  endYear: {
    type: Number,
    required: [true, "End year is required"],
    min: [2000, "End year must be 2000 or later"],
    max: [2030, "End year cannot be after 2030"],
  },
}, { timestamps: true });

module.exports = mongoose.model("Student", studentSchema);