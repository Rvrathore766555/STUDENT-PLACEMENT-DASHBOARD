const mongoose = require("mongoose");

const placementSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        required: true,
        trim: true,
    },
    phoneNo: {
        type: String,
        required: true,
        trim: true,
    },
    batch: {
        type: Number,
        required: true,
    },
   
    startYear: {
        type: Number,
        required: true,
    },
    endYear: {
        type: Number,
        required: true,
    },
    courseName: {
        type: String,
        required: true,
        trim: true,
    },
    skills: {
        type: [String],
        required: true,
    },
    resume: {
        type: String,
        required: true,
    },
    hrRound: {
        type: String,
        required: true,
    },
    techRound: {
        type: String,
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
    },
    internshipstartdate: {
        type: String,
        required: true,
    },
    internshipenddate: {
        type: String,
        required: true,
    },
    internshipCompletionDate: {
        type: String,
        required: true,
    },
    performance: {
        type: String,
        enum: ["Good", "Excellent"],
        required: true,
    },
    projectsDone: {
        type: Number,
        required: true,
    },
    callResponse: {
        type: String,
        required: true,
        enum: ["Positive", "Negative", "Not Picked", "Not Interested"],
        trim: true,
    },
     batchname: {
        type: String,
        required: true,
        trim: true,
    },
     company: {
        type: String,
        required: true,
        trim: true,
    },
    interviewCount: {
        type: Number,
        required: true,
        min: 0,
    },
}, { timestamps: true });

module.exports = mongoose.model("final", placementSchema);