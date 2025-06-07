const Performance = require("../models/Performance");

exports.getAllPerformances = async (req, res) => {
  try {
    const performances = await Performance.find();
    res.status(200).json(performances);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createPerformance = async (req, res) => {
  try {
    const performance = new Performance(req.body);
    await performance.save();
    res.status(201).json(performance);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};