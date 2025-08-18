const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { ensureAuthenticated, ensureManager } = require('../middleWare/authmiddleware');
const chickOrder = require('../models/OrderModel');
const ChicksStock = require('../models/ChickStockModel');
const chickRequest = require('../models/RequestsModel');
const FeedOrder = require('../models/feedOrder');
const FeedStock = require('../models/feedStockModel');
const Notification = require('../models/notification');



//View All Chick Requests
router.get('/manager/requests', ensureAuthenticated, ensureManager, async (req, res) => {
  try {
    // Find requests by status and populate the `user` field
    const pendingRequests = await chickRequest.find({ status: 'pending' }).populate('user');
    const approvedRequests = await chickRequest.find({ status: 'approved' }).populate('user');
    const dispatchedRequests = await chickRequest.find({ status: 'dispatched' }).populate('user');
    const canceledRequests = await chickRequest.find({ status: 'canceled' }).populate('user');

    res.render('manager/requests', {
      approvedRequests,
      dispatchedRequests,
      canceledRequests,
      pendingRequests
    });

  } catch (error) {
    console.error(error.message);
    req.flash('error', 'Failed to load requests');
    res.redirect('/manager/requests');
  }
});


// Approve Chick Requests
router.post('/requests/approve/:id', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const request = await chickRequest.findById(req.params.id).populate('user');

        if (!request) {
            req.flash('error', 'Order not found');
            return res.redirect('/manager/requests');
        }

        const stock = await ChicksStock.findOne({
            chickCategory: request.chickCategory,
            chickType: request.chickType
        });

        if (!stock || stock.quantity < request.quantity) {
            req.flash('error', 'Insufficient stock');
            return res.redirect('/manager/requests');
        }

        stock.quantity -= request.quantity;
        await stock.save();

        request.status = 'approved';
        request.approvedDate = new Date();
        await request.save();

        // Notify farmer
        await Notification.create({
            user: request.user._id,
            message: `Your chick request for ${request.quantity} ${request.chickType} has been approved.`,
            type: 'success',
            forRole: 'farmer'
        });

        req.flash('success', 'Request approved successfully');
        res.redirect('/manager/requests');

    } catch (err) {
        console.error(err.message);
        req.flash('error', 'Failed to approve request');
        res.redirect('/manager/requests');
    }
});

//DISPATCH REQUEST
router.post('/requests/dispatch/:id', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const requestId = req.params.id;

        const request = await chickRequest.findById(requestId).populate('user');  
        if (!request) {
            req.flash('error', 'Request not found');
            return res.redirect('/manager/requests');
        }

        if (request.status !== 'approved') {
            req.flash('error', 'Only approved requests can be dispatched');
            return res.redirect('/manager/requests');
        }

        request.status = 'dispatched';
        request.dispatchedDate = new Date();

        await request.save();

        req.flash('success', 'Chick request dispatched and farmer notified.');
        res.redirect('/manager/requests');
    } catch (err) {
        console.error(err);
        req.flash('error', 'Error dispatching request');
        res.redirect('/manager/requests');
    }
});


// Reject Chick Request 
router.post('/requests/reject/:id', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const request = await chickRequest.findById(req.params.id).populate('user');

        if (!request) {
            req.flash('error', 'Order not found');
            return res.redirect('/manager/requests');
        }

        // Update request status
        request.status = 'canceled';
        request.canceledDate = new Date();
        request.rejectionReason = req.body.rejectionReason || '';
        await request.save();

        // Notify farmer only if user exists
        if (request.user) {
            try {
                await Notification.create({
                    user: request.user._id,
                    message: `Your chick request for ${request.quantity} ${request.chickType} was rejected.`,
                    type: 'error',
                    forRole: 'farmer'
                });
            } catch (notifErr) {
                console.error('Notification creation failed:', notifErr);
                // Do not fail the main process if notification fails
            }
        }

        // Success flash
        req.flash('success', 'Request rejected successfully');
        res.redirect('/manager/requests');

    } catch (err) {
        console.error('Reject request error:', err);
        req.flash('error', 'Failed to reject request');
        res.redirect('/manager/requests');
    }
});




// view feed orders
router.get('/manager/feed-requests', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const pendingFeedRequests = await FeedOrder.find({ status: 'pending' }).populate('user', 'firstName lastName');
        const approvedFeedRequests = await FeedOrder.find({ status: 'approved' }).populate('user', 'firstName lastName');
        const dispatchedFeedRequests = await FeedOrder.find({ status: 'dispatched' }).populate('user', 'firstName lastName');
        const canceledFeedRequests = await FeedOrder.find({ status: 'canceled' }).populate('user', 'firstName lastName');

        res.render('manager/feed-requests', {
            pendingFeedRequests,
            approvedFeedRequests,
            dispatchedFeedRequests,
            canceledFeedRequests,
            user: req.user
        });

    } catch (error) {
        console.error(error.message);
        req.flash('error', 'Failed to load requests');
        res.redirect('/manager/feed-requests');
    }
});


// Approve feed orders

router.post('/feed-requests/approve/:id', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const feedOrder = await FeedOrder.findById(req.params.id).populate('user', 'firstName lastName');

        if (!feedOrder) {
            req.flash('error', 'Order not found');
            return res.redirect('/manager/feed-requests');
        }

        const feedStock = await FeedStock.findOne({
            feedType: feedOrder.feedType
        });

        if (!feedStock || feedStock.quantity < feedOrder.quantity) {
            req.flash('error', 'Insufficient stock');
            return res.redirect('/manager/feed-requests');
        }

        feedStock.quantity -= feedOrder.quantity;
        await feedStock.save();

        feedOrder.status = 'approved';
        feedOrder.approvedDate = new Date();
        await feedOrder.save();

        // Notify farmer
        await Notification.create({
            user: feedOrder.user._id,
            message: `Your feed request for ${feedOrder.quantity} bags of ${feedOrder.feedType} has been approved.`,
            type: 'success',
            forRole: 'farmer'
        });

        req.flash('success', 'Feed request approved successfully');
        res.redirect('/manager/feed-requests');

    } catch (error) {
        console.error(error.message);
        req.flash('error', 'Failed to approve feed request');
        res.redirect('/manager/feed-requests');
    }
});

// Dispatch feed Orders
router.post('/feed-requests/dispatch/:id', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const feedOrder = await FeedOrder.findById(req.params.id);
        if (!feedOrder || feedOrder.status !== 'approved') {
            req.flash('error', 'Invalid or already dispatched request.');
            return res.redirect('/manager/feed-requests');
        }

        feedOrder.status = 'dispatched';
        feedOrder.dispatchedDate = new Date();
        await feedOrder.save();

        req.flash('success', 'Feed request dispatched and farmer notified.');
        res.redirect('/manager/feed-requests');
    } catch (err) {
        console.error(err);
        req.flash('error', 'Something went wrong during dispatch.');
        res.redirect('/manager/feed-requests');
    }
});


// Reject feed Orders
router.post('/feed-requests/reject/:id', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const feedOrder = await FeedOrder.findById(req.params.id).populate('user');

        if (!feedOrder) {
            req.flash('error', 'Order not found');
            return res.redirect('/manager/feed-requests');
        }

        // Update order status
        feedOrder.status = 'canceled';
        feedOrder.canceledDate = new Date();
        feedOrder.rejectionReason = req.body.rejectionReason || '';
        await feedOrder.save();

        // Notify farmer if user exists
        if (feedOrder.user) {
            try {
                await Notification.create({
                    user: feedOrder.user._id,
                    message: `Your feed request for ${feedOrder.quantity} bags of ${feedOrder.feedType} was rejected.`,
                    type: 'error',
                    forRole: 'farmer'
                });
            } catch (notifErr) {
                console.error('Notification creation failed:', notifErr);
            }
        }

        req.flash('success', 'Request rejected successfully');
        res.redirect('/manager/feed-requests');

    } catch (error) {
        console.error('Reject feed request error:', error);
        req.flash('error', 'Failed to reject request');
        res.redirect('/manager/feed-requests');
    }
});


//Getting all orders made by the sales rep
router.get('/manager/orders', ensureAuthenticated, ensureManager, async (req, res) => {
  try {
    const pendingRequests = await chickOrder.find({ status: 'pending' })
      .populate('farmerId', 'firstName lastName phoneNumber')
      .populate('salesRep', 'firstName lastName email')
      .sort({ createdAt: -1 });

    const approvedRequests = await chickOrder.find({ status: 'approved' })
      .populate('farmerId', 'firstName lastName phoneNumber')
      .populate('salesRep', 'firstName lastName email')
      .sort({ approvedDate: -1 });

    const dispatchedRequests = await chickOrder.find({ status: 'dispatched' })
      .populate('farmerId', 'firstName lastName phoneNumber')
      .populate('salesRep', 'firstName lastName email')
      .sort({ dispatchedDate: -1 });

    const cancelledRequests = await chickOrder.find({ status: 'rejected' })
      .populate('farmerId', 'firstName lastName phoneNumber')
      .populate('salesRep', 'firstName lastName email')
      .sort({ canceledDate: -1 });

    res.render('manager/salesrepOrders', {
      currentUser: req.user,
      pendingRequests,
      approvedRequests,
      dispatchedRequests,
      cancelledRequests
    });
  } catch (err) {
    console.error('Error fetching manager orders:', err);
    req.flash('error', 'Failed to load orders');
    res.redirect('/manager/dashboard');
  }
});

// Approve Sales Rep Chick Order
router.post('/manager/orders/approve/:id', ensureAuthenticated, ensureManager, async (req, res) => {
  try {
    const order = await chickOrder.findById(req.params.id).populate('farmerId').populate('salesRep');

    if (!order) {
      req.flash('error', 'Order not found');
      return res.redirect('/manager/orders');
    }

    // Check stock availability
    const stock = await ChicksStock.findOne({
      chickCategory: order.chickCategory,
      chickType: order.chickType
    });

    if (!stock || stock.quantity < order.quantity) {
      req.flash('error', 'Insufficient stock');
      return res.redirect('/manager/orders');
    }

    // Deduct stock
    stock.quantity -= order.quantity;
    await stock.save();

    // Update order status and date
    order.status = 'approved';
    order.approvedDate = new Date();
    await order.save();

    // Notify sales rep (optional)
    await Notification.create({
      user: order.salesRep._id,
      message: `The order you placed for farmer ${order.farmerId.firstName} has been approved.`,
      type: 'info',
      forRole: 'salesrep'
    });

    req.flash('success', 'Order approved successfully');
    res.redirect('/manager/orders');

  } catch (err) {
    console.error(err);
    req.flash('error', 'Failed to approve order');
    res.redirect('/manager/orders');
  }
});

// Reject Sales Rep Chick Order
router.post('/manager/orders/reject/:id', ensureAuthenticated, ensureManager, async (req, res) => {
  try {
    const order = await chickOrder.findById(req.params.id).populate('farmerId').populate('salesRep');

    if (!order) {
      req.flash('error', 'Order not found');
      return res.redirect('/manager/orders');
    }

    order.status = 'rejected';
    order.canceledDate = new Date();
    order.rejectionReason = req.body.rejectionReason || ''; 

    await order.save();

    // Notify sales rep
    await Notification.create({
      user: order.salesRep._id,
      message: `The order you placed for farmer ${order.farmerId.firstName} has been rejected.`,
      type: 'error',
      forRole: 'salesrep'
    });

    req.flash('success', 'Order rejected successfully');
    res.redirect('/manager/orders');

  } catch (err) {
    console.error('Reject order error:', err);
    req.flash('error', 'Failed to reject order');
    res.redirect('/manager/orders');
  }
});

//Dispatching the Order
router.post('/manager/orders/dispatch/:id', ensureAuthenticated, ensureManager, async (req, res) => {
  try {
    const order = await chickOrder.findById(req.params.id).populate('farmerId').populate('salesRep');

    if (!order) {
      req.flash('error', 'Order not found');
      return res.redirect('/manager/orders');
    }

    if (order.status !== 'approved') {
      req.flash('error', 'Only approved orders can be dispatched');
      return res.redirect('/manager/orders');
    }

    order.status = 'dispatched';
    order.dispatchedDate = new Date();

    await order.save();


    // Notify sales rep
    await Notification.create({
      user: order.salesRep._id,
      message: `The order you placed for farmer ${order.farmerId.firstName} has been dispatched.`,
      type: 'success',
      forRole: 'salesrep',
    });

    req.flash('success', 'Order dispatched successfully');
    res.redirect('/manager/orders');

  } catch (err) {
    console.error('Dispatch order error:', err);
    req.flash('error', 'Failed to dispatch order');
    res.redirect('/manager/orders');
  }
});

module.exports = router;