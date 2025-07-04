import Internship from '../models/Internship.js';
import fs from 'fs';

// (All your existing functions here: sanitizeInput, sanitizeObject, getCountryCodes, validatePhoneNumber, validateYear, validateSkills, checkPDFForMaliciousContent)

export const createInternship = [
  // (All your existing validation middlewares)
  async (req, res) => {
    // (Your existing createInternship function body)
  },
];

export const getAllInternships = async (req, res) => {
  try {
    const internships = await Internship.find().sort({ createdAt: -1 });
    res.status(200).json(internships);
  } catch (error) {
    console.error('Error fetching internships:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getInternshipById = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }
    res.status(200).json(internship);
  } catch (error) {
    console.error('Error fetching internship:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updateInternship = [
  // (All your existing validation middlewares)
  async (req, res) => {
    // (Your existing updateInternship function body)
  },
];

export const deleteInternship = async (req, res) => {
  try {
    const internship = await Internship.findById(req.params.id);
    if (!internship) {
      return res.status(404).json({ message: 'Internship not found' });
    }

    if (internship.resume && fs.existsSync(internship.resume)) {
      fs.unlinkSync(internship.resume);
    }

    await Internship.deleteOne({ _id: req.params.id });
    res.status(200).json({ message: 'Internship deleted successfully' });
  } catch (error) {
    console.error('Error deleting internship:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};