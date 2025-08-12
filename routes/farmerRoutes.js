const express = require('express');
const router = express.Router();
const chickRequest = require('../models/RequestsModel');
const feedRequest = require('../models/feedOrder');
const User = require('../models/User');
const { ensureAuthenticated, ensureFarmer } = require('../middleWare/authmiddleware');
const Notification = require('../models/notification');

router.get('/farmer/dashboard', ensureAuthenticated, ensureFarmer, async (req, res) => {
  try {
    const userId = req.user._id;

    //Stats cards
    const totalOrders = await chickRequest.countDocuments({ user: userId });
    const pendingOrders = await chickRequest.countDocuments({ user: userId, status: 'pending' });
    const approvedOrders = await chickRequest.countDocuments({ user: userId, status: 'approved' });

    const lastApprovedFeedOrder = await feedRequest
      .findOne({ user: userId, status: 'approved' })
      .sort({ dateRequested: -1 });

    const feedBalance = lastApprovedFeedOrder ? lastApprovedFeedOrder.quantity : 0;
    const lastOrderDate = lastApprovedFeedOrder ? lastApprovedFeedOrder.dateRequested : null;
    const notifications = await Notification.find({ user: userId })
      .sort({ createdAt: -1 })
      .lean();


    let nextEligibilityDate = null;
    if (lastOrderDate) {
      const date = new Date(lastOrderDate);
      date.setMonth(date.getMonth() + 4);
      nextEligibilityDate = date;
    }

    // Chick Requests & Feed Orders
    const chickRequests = await chickRequest.find({ user: userId })
      .sort({ requestDate: -1 })
      .lean();

    const feedOrders = await feedRequest.find({ user: userId })
      .sort({ dateRequested: -1 })
      .lean();

    res.render('farmer/dashboard', {
      title: 'Farmer Dashboard',
      currentUser: req.user,
      totalOrders,
      pendingOrders,
      approvedOrders,
      feedBalance,
      nextEligibilityDate,
      chickRequests,
      feedOrders,
      notifications
    });

  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).send('Error loading dashboard');
  }
});




// Route for requesting chicks
router.get('/requestForm', ensureAuthenticated, ensureFarmer, async (req, res) => {
  try {
    const requests = await chickRequest.find({ user: req.session.user._id });
    const isStarter = requests.length === 0;
    res.render('farmer/chickRequest', { isStarter });
  } catch (error) {
    console.error(error.message);
    res.redirect('farmer/chickRequest')
  }

});

router.post('/requestForm', ensureAuthenticated, ensureFarmer, async (req, res) => {
  try {
    const { farmerAge, farmerType, quantity, chickType, chickCategory, phoneNumber, address, dateRequested } = req.body;

    const fourMonthsAgo = new Date();
    fourMonthsAgo.setMonth(fourMonthsAgo.getMonth() - 4);

    // Check if a chick request exists within last 4 months
    const recentRequest = await chickRequest.findOne({
      user: req.user._id,
      dateRequested: { $gte: fourMonthsAgo }
    });

    if (recentRequest) {
      req.flash('error', 'You can only request chicks every 4 months.');
      return res.redirect('/farmer/dashboard');
    }

    // Create the chick request
    const newRequest = new chickRequest({
      farmerAge,
      farmerType,
      quantity,
      chickType,
      chickCategory,
      unitPrice: 1650,
      totalPrice: quantity * 1650,
      phoneNumber,
      address,
      dateRequested: dateRequested || new Date(),
      user: req.user._id
    });

    await newRequest.save();

    // Notify manager
    await Notification.create({
      user: req.user._id,
      message: `New chick request from ${req.user.firstName} ${req.user.lastName} (${quantity} ${chickType} ${chickCategory})`,
      type: 'info',
      forRole: 'manager',
    });

    req.flash('success', 'Chick request submitted successfully!');
    res.redirect('/farmer/dashboard');

  } catch (error) {
    console.error(error);
    req.flash('error', 'Failed to submit chick request');
    res.status(400).render('farmer/chickRequest');
  }
});



// Route for Feed Order

// GET feed order form
router.get('/feed-order', ensureAuthenticated, ensureFarmer, async (req, res) => {
  try {
    res.render('farmer/feedOrder');
  } catch (error) {
    console.error('Error rendering feed order form:', error);
    req.flash('error', 'Failed to load form.');
    res.redirect('/farmer/dashboard');
  }
});

// POST feed order form submission
router.post('/feed-order', ensureAuthenticated, ensureFarmer, async (req, res) => {
  try {
    const { feedType, quantity } = req.body;

    // Calculate 4 months ago
    const fourMonthsAgo = new Date();
    fourMonthsAgo.setMonth(fourMonthsAgo.getMonth() - 4);

    // Check for a recent order within last 4 months
    const recentOrder = await feedRequest.findOne({
      user: req.user._id,
      dateRequested: { $gte: fourMonthsAgo }
    });

    if (recentOrder) {
      req.flash('error', 'You can only request feed every 4 months.');
      return res.redirect('/farmer/dashboard');
    }

    // If allowed, save new order
    const order = new feedRequest({
      user: req.user._id,
      feedType,
      quantity,
      unitPrice: 50000,
      amountPaid: quantity * 50000,
      dateRequested: new Date()
    });

    await order.save();

    // Create notification for manager
    const farmerName = `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || 'Unknown Farmer';

    await Notification.create({
      user: req.user._id,
      message: `New feed request from ${farmerName} (${quantity} bags of ${feedType})`,
      type: 'info',
      forRole: 'manager',
      createdAt: new Date()
    });

    req.flash('success', 'Feed request submitted!');
    res.redirect('/farmer/dashboard');

  } catch (error) {
    console.error('Error submitting feed request:', error);
    req.flash('error', 'Failed to submit feed request');
    res.redirect('/farmer/feed-order');
  }
});



// GET Farmer Profile
router.get('/farmer/profile', ensureAuthenticated, ensureFarmer, (req, res) => {
  try {
    res.render('farmer/profile', {
      title: 'Your Profile',
      currentUser: req.user
    });
  } catch (err) {
    console.error('Profile page error:', err);
    res.status(500).send('Error loading profile');
  }
});










module.exports = router;