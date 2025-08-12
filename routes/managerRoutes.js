const express = require('express');
const router = express.Router();
const { ensureAuthenticated, ensureManager } = require('../middleWare/authmiddleware');
const ChicksStock = require('../models/ChickStockModel');
const chickRequest = require('../models/RequestsModel');
const User = require('../models/User');
const FeedOrder = require('../models/feedOrder');
const FeedStock = require('../models/feedStockModel');
const chickOrder = require('../models/OrderModel');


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



//Revenue
// router.get('/manager/revenue', ensureAuthenticated, ensureManager, async (req, res) => {
//     try {
//         // Chick sales: approved or dispatched
//         const chickSales = await chickRequest.find({
//             status: { $in: ['approved', 'dispatched'] }
//         }).populate('user');

//         const totalChickRevenue = chickSales.reduce((sum, req) => {
//             return sum + (req.totalPrice || (req.quantity * req.unitPrice));
//         }, 0);

//         // Feed sales: approved or dispatched
//         const feedSales = await FeedOrder.find({
//             status: { $in: ['approved', 'dispatched'] }
//         }).populate('user');

//         const totalFeedRevenue = feedSales.reduce((sum, order) => {
//             return sum + (order.amountPaid || (order.quantity * (order.unitPrice || 0)));
//         }, 0);

//         //  Total revenue = chick + feed
//         const totalRevenue = totalChickRevenue + totalFeedRevenue;

//         //  Render page with both tables
//         res.render('manager/revenue', {
//             chickSales: chickSales || [],
//             feedSales: feedSales || [],
//             totalChickRevenue,
//             totalFeedRevenue,
//             totalRevenue
//         });

//     } catch (err) {
//         console.error('Revenue Error:', err);
//         req.flash('error', 'Unable to load revenue report.');
//         res.redirect('/manager/dashboard');
//     }
// });

// // // Manager view: Calculate total revenue from all sales rep orders
// router.get('/salesrep/revenue', ensureAuthenticated, ensureManager, async (req, res) => {
//     try {
//         const unitPrice = 1650; // price per chick in UGX

//         // Fetch all chick orders from sales reps that have been approved or dispatched
//         const orders = await chickOrder.find({
//             status: { $in: ['approved', 'dispatched'] }
//         }).populate('salesRep', 'name'); // so we can display the sales rep name

//         // Calculate the total revenue
//         const totalRevenue = orders.reduce((sum, order) => {
//             return sum + (order.quantity * unitPrice);
//         }, 0);

//         // Render a Pug template to display the results
//         res.render('manager/salesrep-revenue', {
//             user: req.user,        // logged-in manager
//             totalRevenue,          // sum of all revenue
//             orders                 // list of orders for display
//         });

//     } catch (err) {
//         console.error('Error calculating sales rep revenue:', err);
//         req.flash('error', 'Could not calculate revenue.');
//         res.redirect('/manager/dashboard');
//     }
// });

// routes/manager.js (or your manager route file)
router.get('/manager/revenue', ensureAuthenticated, ensureManager, async (req, res) => {
  try {
    const chickUnitPrice = 1650;
    const feedUnitPrice = 50000;

    // Get chick sales
    const chickSales = await chickRequest.find({
      status: { $in: ['approved', 'dispatched'] }
    }).populate('user', 'firstName lastName');

    // Get feed sales
    const feedSales = await FeedOrder.find({
      status: { $in: ['approved', 'dispatched'] }
    }).populate('user', 'firstName lastName');

    // Get sales rep orders (approved or dispatched)
    const salesRepOrders = await chickOrder.find({
      status: { $in: ['approved', 'dispatched'] }
    })
      .populate('salesRep', 'firstName lastName')
      .populate('farmerId', 'firstName lastName');

    // Calculate total revenue from chicks and feed
    const chickRevenue = chickSales.reduce((sum, order) => sum + (order.quantity * chickUnitPrice), 0);
    const feedRevenue = feedSales.reduce((sum, order) => sum + (order.quantity * feedUnitPrice), 0);
    const totalRevenue = chickRevenue + feedRevenue;

    // Calculate sales rep revenue
    const salesRepRevenue = salesRepOrders.reduce((sum, order) => sum + (order.quantity * chickUnitPrice), 0);

    res.render('manager/revenue', {
      user: req.user,
      totalRevenue,
      salesRepRevenue,
      chickSales,
      feedSales,
      salesRepOrders
    });

  } catch (err) {
    console.error('Error fetching revenue data:', err);
    req.flash('error', 'Could not load revenue data.');
    res.redirect('/manager/dashboard');
  }
});



module.exports = router;