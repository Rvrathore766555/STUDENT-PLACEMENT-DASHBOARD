const Notification = require('../models/Notification');
const Internship = require('../models/Internship');
const moment = require('moment');

// Helper function to generate "Internship Ending Today" notifications
const generateInternshipEndingNotifications = async () => {
  const today = moment().startOf('day').toDate();
  const internships = await Internship.find({
    endDate: {
      $gte: today,
      $lt: moment(today).endOf('day').toDate(),
    },
  });

  const notifications = internships.map((internship) => ({
    type: 'internship_ending',
    title: 'Internship Ending Today',
    description: `Internship for student ${internship.studentName} at ${internship.company} ends today.`,
    timestamp: moment().fromNow(),
  }));

  return notifications;
};

// Get all notifications
exports.getNotifications = async (req, res) => {
  try {
    // Fetch existing notifications
    let notifications = await Notification.find().sort({ createdAt: -1 });

    // Generate and append "Internship Ending Today" notifications
    const internshipEndingNotifications = await generateInternshipEndingNotifications();
    notifications = [...internshipEndingNotifications, ...notifications];

    res.status(200).json(notifications);
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new notification (e.g., triggered by other controllers)
exports.createNotification = async (req, res) => {
  try {
    const { type, title, description } = req.body;
    const notification = new Notification({
      type,
      title,
      description,
      timestamp: moment().fromNow(),
    });
    await notification.save();
    res.status(201).json(notification);
  } catch (error) {
    console.error('Error creating notification:', error);
    res.status(500).json({ message: 'Server error' });
  }
};