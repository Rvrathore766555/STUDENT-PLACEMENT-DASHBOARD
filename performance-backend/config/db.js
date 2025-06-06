const mongoose = require("mongoose");

const connectDB = async() => {
    try {
        await mongoose.connect(process.env.PERFORMANCE_MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log("Connected to Performance MongoDB");
    } catch (error) {
        console.error("MongoDB connection error:", error);
        process.exit(1);
    }
};

module.exports = connectDB;