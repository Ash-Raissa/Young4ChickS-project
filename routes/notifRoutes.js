const express = require('express');
const router = express.Router();
const Notification = require('../models/notification');
const {ensureAuthenticated} = require('../middleWare/authmiddleware');



router.get('/notifications', ensureAuthenticated, async (req, res) => { 
  try {
    let filter = {};
    const role = req.user.role; // 'manager', 'farmer', 'salesrep'

    if (role === 'manager') {
      filter = { forRole: 'manager' };
    } else if (role === 'farmer') {
      filter = { forRole: 'farmer', user: req.user._id };
    } else if (role === 'salesrep') {
      filter = { forRole: 'salesrep', user: req.user._id };
    }

    // Fetch notifications
    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .lean();

    // Mark all as read
    await Notification.updateMany(filter, { isRead: true });

    res.render('notifications', {
      title: 'Notifications',
      currentUser: req.user,
      notifications,
      role
    });

  } catch (err) {
    console.error('Notifications error:', err);
    res.status(500).send('Error loading notifications');
  }
});



router.post('/notifications/mark-all-read', ensureAuthenticated, async (req, res) => {
  try {
    await Notification.updateMany(
      { forRole: req.user.role, read: false },
      { $set: { read: true } }
    );
    req.flash('success', 'All notifications marked as read');
    res.redirect('/notifications');
  } catch (err) {
    console.error('Mark read error:', err);
    req.flash('error', 'Failed to mark notifications as read');
    res.redirect('/notifications');
  }
});










module.exports = router;