const express = require('express');
const router = express.Router();
const chickRequest = require('../models/RequestsModel');
const feedRequest = require('../models/feedOrder');
const User = require('../models/User');
const { ensureAuthenticated, ensureFarmer } = require('../middleWare/authmiddleware');
const Notification = require('../models/notification');


//FARMER DASHBOARD ROUTE
router.get('/farmer/dashboard', ensureAuthenticated, ensureFarmer, async (req, res) => {
  try {
    const userId = req.user._id;

    const totalOrders = await chickRequest.countDocuments({ user: userId });
    const pendingOrders = await chickRequest.countDocuments({ user: userId, status: 'pending' });
    const approvedOrders = await chickRequest.countDocuments({ user: userId, status: 'approved' });

    const lastChickRequest = await chickRequest
      .findOne({ user: userId })
      .sort({ dateRequested: -1 });

    const lastRequestDate = lastChickRequest ? lastChickRequest.dateRequested : null;

    let nextEligibilityDate = null;
    if (lastRequestDate) {
      nextEligibilityDate = new Date(lastRequestDate.getTime());
      nextEligibilityDate.setMonth(nextEligibilityDate.getMonth() + 4);
    }

    const chickRequests = await chickRequest
      .find({ user: userId })
      .sort({ dateRequested: -1 })
      .lean();

    const feedOrders = await feedRequest
      .find({ user: userId })
      .sort({ dateRequested: -1 })
      .lean();

    const notifications = await Notification
      .find({ user: userId })
      .sort({ createdAt: -1 })
      .lean();

    res.render('farmer/dashboard', {
      title: 'Farmer Dashboard',
      currentUser: req.user,
      totalOrders,
      pendingOrders,
      approvedOrders,
      lastRequestDate,
      nextEligibilityDate,
      chickRequests,
      feedOrders,
      notifications
    });

  } catch (err) {
    console.error('Dashboard error:', err);
    req.flash('error', 'Error loading dashboard');
    res.redirect('/');
  }
});



// ROUTE FOR REQUESTING CHICKS
//Get Chick Request Form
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

//Submit the Chick Request Form
router.post('/requestForm', ensureAuthenticated, ensureFarmer, async (req, res) => {
  try {
    const { farmerAge, farmerType, quantity, chickType, chickCategory, phoneNumber, address, dateRequested } = req.body;

    const fourMonthsAgo = new Date();
    fourMonthsAgo.setMonth(fourMonthsAgo.getMonth() - 4);

    const recentRequest = await chickRequest.findOne({
      user: req.user._id,
      dateRequested: { $gte: fourMonthsAgo }
    });

    if (recentRequest) {
      req.flash('error', 'You can only request chicks every 4 months.');
      return res.redirect('/farmer/dashboard');
    }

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



// ROUTE FOR FEED ORDER
// Get feed order form
router.get('/feed-order', ensureAuthenticated, ensureFarmer, async (req, res) => {
  try {
    res.render('farmer/feedOrder');
  } catch (error) {
    console.error('Error rendering feed order form:', error);
    req.flash('error', 'Failed to load form.');
    res.redirect('/farmer/dashboard');
  }
});

//Submit Feed Order Form 
router.post('/feed-order', ensureAuthenticated, ensureFarmer, async (req, res) => {
  try {
    const { feedType, quantity } = req.body;


    const order = new feedRequest({
      user: req.user._id,
      feedType,
      quantity,
      unitPrice: 50000,
      amountPaid: quantity * 50000,
      dateRequested: new Date()
    });

    await order.save();

    await Notification.create({
      user: req.user._id,
      message: `New feed request from ${req.user.firstName} ${req.user.lastName} (${quantity} bags of ${feedType})`,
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


// Get Farmer Profile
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