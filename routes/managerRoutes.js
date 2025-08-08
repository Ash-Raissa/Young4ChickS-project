const express = require('express');
const router = express.Router();
const { ensureAuthenticated, ensureManager } = require('../middleWare/authmiddleware');
const ChicksStock = require('../models/ChickStockModel');
const chickRequest = require('../models/RequestsModel');
const User = require('../models/User');
const FeedOrder = require('../models/feedOrder');
const FeedStock = require('../models/feedStockModel');
const Notification = require('../models/notification');


// Manager Dashboard Route
router.get('/manager/dashboard', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const success = req.flash('success');
        // Fetch all dashboard data
        const pendingOrders = await chickRequest.countDocuments({ status: 'pending' });
        const approvedOrders = await chickRequest.countDocuments({ status: 'approved' });
        const dispatchedOrders = await chickRequest.countDocuments({ status: 'dispatched' });
        const canceledOrders = await chickRequest.countDocuments({ status: 'canceled' });

        const totalFarmers = await User.countDocuments({ role: 'farmer' });

        const stock = await ChicksStock.find();
        const feedStock = await FeedStock.find();
        const feedOrders = await FeedOrder.find().sort({ dateRequested: -1 }).limit(10).populate('user', 'firstName')
        const recentRequests = await chickRequest.find().sort({ dateRequest: -1 })
            .limit(5)
            .populate('user', 'firstName')

        const chickSales = await chickRequest.aggregate([
            { $match: { status: { $in: ['dispatched', 'approved'] } } },
            {
                $group: {
                    _id: null,
                    totalQuantity: { $sum: '$quantity' },
                    totalChickSales: { $sum: { $multiply: ['$quantity', 1650] } }
                }
            }
        ]);

        const feedSales = feedOrders.reduce((total, order) => total + order.amountPaid, 0);
        const totalAmountDue = feedOrders.reduce((total, order) => total + order.unitPrice, 0);
        const totalRevenue = feedSales + (chickSales.length > 0 ? chickSales[0].totalChickSales : 0);

        res.render('manager/dashboard', {
            title: 'Manager Dashboard',
            currentUser: req.user,
            pendingOrders,
            approvedOrders,
            dispatchedOrders,
            canceledOrders,
            totalFarmers,
            recentRequests,
            stock,
            feedStock,
            feedOrders,
            totalRevenue,
            totalAmountDue,
            feedSales,
            chickSales: chickSales[0] || { totalQuantity: 0, totalChickSales: 0 },
            success
        });

    } catch (error) {
        console.error(error);
        req.flash('error', 'Server error');
        res.redirect('/manager/dashboard');
    }
});


//View chick requests (in the request page)
router.get('/manager/requests', ensureAuthenticated, ensureManager, async (req, res) => {
    try {

        const pendingRequests = await chickRequest.find({ status: 'pending' }).populate('user');
        const approvedRequests = await chickRequest.find({ status: 'approved' }).populate('user');
        const dispatchedRequests = await chickRequest.find({ status: 'dispatched' }).populate('user');
        const canceledRequests = await chickRequest.find({ status: 'canceled' }).populate('user');

        res.render('manager/requests', {
            approvedRequests, dispatchedRequests, canceledRequests, pendingRequests
        });

    } catch (error) {
        console.error(error.message);
        req.flash('error', 'Failed to load requests');
        res.redirect('/manager/requests');
    }
});


//Get list of farmers in the database(farmers page)
router.get('/farmerList', async (req, res) => {
    try {
        const farmers = await User.find({ role: 'farmer' }).sort({ $natural: -1 });
        console.log(farmers[0]);
        res.render('manager/farmers', { farmers });
    } catch (err) {
        console.error(err);
        res.status(400).send('Unable to find farmers');
    }
});


// Updating users(farmers)
router.get('/updatefarmer/:id', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const updateFarmer = await User.findOne({ _id: req.params.id })
        res.render('manager/update-farmer', { farmer: updateFarmer });
    } catch (err) {
        console.error(err);
        res.status(400).send('Unable to update farmer');
    }
});

router.post('/updatefarmer', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        await User.findByIdAndUpdate({ _id: req.query.id }, req.body);
        res.redirect('/farmerList');
    } catch (error) {
        res.status(400).send('Update failed');
        console.log(error.message);
    }
});


//Deleting Users (farmers)
router.post('/deletefarmer', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        await User.deleteOne({ _id: req.body.id })
        res.redirect('/farmerList')
    } catch (error) {
        res.status(400).send('Unable to delete farmer');
    }
})



//Add New Chick Stock 
router.get('/manager/add-stock', (req, res) => {
    res.render('manager/stock');
});

router.post('/manager/add-stock', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const newStock = new ChicksStock(req.body);
        await newStock.save();
        req.flash('success', 'Stock added successfully');
        res.redirect('/manager/stock');
    } catch (error) {
        console.error(error);
        req.flash('error', 'failed to add stock');
        res.redirect('/manager/stock');
    }
});



//Add feed stock
router.get('/manager/add-feed', (req, res) => {
    res.render('manager/stock');
});

router.post('/manager/add-feed', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const newFeedStock = new FeedStock(req.body);
        await newFeedStock.save();
        req.flash('success', 'Feed stock added successfully');
        res.redirect('/manager/stock');
    } catch (error) {
        console.error(error);
        req.flash('error', 'failed to add feed stock');
        res.redirect('/manager/stock');
    }
});


//View both StockLists (in the stock page)
router.get('/manager/stock', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const chickStock = await ChicksStock.find();
        const feedStock = await FeedStock.find();

        // Total chick stock
        const totalChickStock = await ChicksStock.aggregate([
            { $group: { _id: null, total: { $sum: "$quantity" } } }
        ]);
        const totalChickCount = totalChickStock.length > 0 ? totalChickStock[0].total : 0;

        // Total feed stock
        const totalFeedStock = await FeedStock.aggregate([
            { $group: { _id: null, total: { $sum: "$quantity" } } }
        ]);
        const totalFeedCount = totalFeedStock.length > 0 ? totalFeedStock[0].total : 0;

        res.render('manager/stock', {
            chickStock,
            feedStock,
            totalChickCount,
            totalFeedCount
        });
    } catch (error) {
        console.error(error);
        req.flash('error', 'Server error');
        res.redirect('/manager/stock');
    }
});

//View and Update Chick Stock
router.get('/stock/:id', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const stock = await ChicksStock.findById(req.params.id);
        res.render('manager/editStock', { stock });
    } catch (error) {
        console.error(error);
        req.flash('error', 'Server error');
        res.redirect('/manager/stock');
    }
});


// Edit (Update) chick stock
router.post('/stock/:id', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        await ChicksStock.findByIdAndUpdate(req.params.id, req.body)
        req.flash('success', 'Chick stock updated successfully.');
        res.redirect('/manager/stock');
    } catch (error) {
        console.error(error);
        req.flash('error', 'Failed to update chick stock.');
        res.redirect('/manager/stock');
    }
});


// Delete chick stock

router.post('/manager/stock/delete/:id', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        await ChicksStock.findByIdAndDelete(req.params.id);
        req.flash('success', 'Chick stock deleted successfully');
        res.redirect('/manager/stock');
    } catch (error) {
        console.error(err);
        req.flash('error', 'Failed to delete chick stock');
        res.redirect('/manager/stock');
    }
});

//
// Get Feed Stock List
router.get('/feed-stock', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const feed = await FeedStock.find();
        feed.length > 0 ? feed : 0,
            res.render('manager/editFeed', { feed });
    } catch (error) {
        console.error(err);
        req.flash('error', 'Server error');
        res.redirect('/manager/stock');
    }
});


//View and Update Feed stock ensureAuthenticated, ensureManager
router.get('/feed-stock/:id', async (req, res) => {
    try {
        const feed = await FeedStock.findById(req.params.id);
        res.render('manager/editFeed', { feed });
    } catch (error) {
        console.error(error);
        req.flash('error', 'Server error');
        res.redirect('/manager/stock');
    }
});

router.post('/feed-stock/:id', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const { type, quantity, stockDate } = req.body;
        await FeedStock.findByIdAndUpdate(req.params.id, {
            type,
            quantity,
            stockDate
        });
        req.flash('success', 'Feed stock updated successfully');
        res.redirect('/manager/stock');
    } catch (error) {
        console.error(error);
        req.flash('error', 'Failed to update feed stock');
        res.redirect('/manager/stock');
    }
});

//Delete feed Stock,
router.post('/manager/feed-stock/delete/:id', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        await FeedStock.findByIdAndDelete(req.params.id);
        req.flash('success', 'Feed stock deleted successfully');
        res.redirect('/manager/stock');
    } catch (error) {
        console.error(error);
        req.flash('error', 'Failed to delete feed stock');
        res.redirect('/manager/stock');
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


router.post('/requests/dispatch/:id', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        const requestId = req.params.id;

        const request = await chickRequest.findById(requestId).populate('user');  // <-- populate user here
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

        request.status = 'canceled';
        request.canceledDate = new Date();
        request.rejectionReason = req.body.rejectionReason || '';
        await request.save();

        //Notify farmer
        await Notification.create({
            user: request.user._id,
            message: `Your chick request for ${request.quantity} ${request.chickType} was rejected.`,
            type: 'error',
            forRole: 'farmer'
        });

        req.flash('success', 'Request rejected successfully');
        res.redirect('/manager/requests');

    } catch (err) {
        console.error(err.message);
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

        feedOrder.status = 'canceled';
        feedOrder.canceledDate = new Date();
        feedOrder.rejectionReason = req.body.rejectionReason || '';
        await feedOrder.save();

        //  Notify farmer
        await Notification.create({
            user: feedOrder.user._id,
            message: `Your feed request for ${feedOrder.quantity} bags of ${feedOrder.feedType} was rejected.`,
            type: 'error',
            forRole: 'farmer'
        });

        req.flash('success', 'Request rejected successfully');
        res.redirect('/manager/feed-requests');

    } catch (error) {
        console.error(error.message);
        req.flash('error', 'Failed to reject request');
        res.redirect('/manager/feed-requests');
    }
});


//Revenue
router.get('/manager/revenue', ensureAuthenticated, ensureManager, async (req, res) => {
    try {
        // Chick sales: approved or dispatched
        const chickSales = await chickRequest.find({
            status: { $in: ['approved', 'dispatched'] }
        }).populate('user');

        const totalChickRevenue = chickSales.reduce((sum, req) => {
            return sum + (req.totalPrice || (req.quantity * req.unitPrice));
        }, 0);

        // Feed sales: approved or dispatched
        const feedSales = await FeedOrder.find({
            status: { $in: ['approved', 'dispatched'] }
        }).populate('user');

        const totalFeedRevenue = feedSales.reduce((sum, order) => {
            return sum + (order.amountPaid || (order.quantity * (order.unitPrice || 0)));
        }, 0);

        //  Total revenue = chick + feed
        const totalRevenue = totalChickRevenue + totalFeedRevenue;

        //  Render page with both tables
        res.render('manager/revenue', {
            chickSales: chickSales || [],
            feedSales: feedSales || [],
            totalChickRevenue,
            totalFeedRevenue,
            totalRevenue
        });

    } catch (err) {
        console.error('Revenue Error:', err);
        req.flash('error', 'Unable to load revenue report.');
        res.redirect('/manager/dashboard');
    }
});




module.exports = router;