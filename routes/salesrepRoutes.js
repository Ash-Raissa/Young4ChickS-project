const express = require('express');
const router = express.Router();
const User = require('../models/User');
const chickOrder = require('../models/OrderModel');
const { ensureAuthenticated, ensureSalesRep } = require('../middleWare/authmiddleware');
const Notification = require('../models/notification');


// GET Dashboard (stats + notifications)
router.get('/salesrep/dashboard', ensureAuthenticated, ensureSalesRep, async (req, res) => {
    try {
        const salesRepId = req.user._id;
        const unitPrice = 1650;

        const totalSales = await chickOrder.countDocuments({ salesRep: salesRepId });
        const pendingOrders = await chickOrder.countDocuments({ salesRep: salesRepId, status: 'pending' });
        const dispatchedOrders = await chickOrder.countDocuments({ salesRep: salesRepId, status: 'dispatched' });

        const approvedOrders = await chickOrder.find({ salesRep: salesRepId, status: 'approved' });
        const revenue = approvedOrders.reduce((sum, order) => sum + (order.quantity * unitPrice), 0);

        // Fetch recent orders with populated farmer names
        const orders = await chickOrder.find({ salesRep: salesRepId })
            .populate('farmerId', 'firstName lastName')
            .sort({ createdAt: -1 })
            .limit(10);

        // Get unique farmer IDs from orders
        const farmerIds = [...new Set(orders.map(o => o.farmerId._id.toString()))];

        // Fetch farmers with contact info included
        const farmers = await User.find({ _id: { $in: farmerIds } }, 'firstName lastName').lean();


        // Add lastOrder date for each farmer
        for (const farmer of farmers) {
            const lastOrder = await chickOrder.findOne({ farmerId: farmer._id }).sort({ createdAt: -1 });
            farmer.lastOrder = lastOrder ? lastOrder.createdAt : null;
        }

        res.render('salesrep/dashboard', {
            currentUser: req.user,
            totalSales,
            pendingOrders,
            dispatchedOrders,
            revenue,
            orders,
            farmers,
        });
    } catch (err) {
        console.error(err);
        req.flash('error', 'Failed to load dashboard');
        res.redirect('/');
    }
});


// GET New Request form
router.get('/salesrep/new-order', ensureAuthenticated, ensureSalesRep, async (req, res) => {
    try {
        const farmers = await User.find({ role: 'farmer' }); // only registered farmers
        res.render('salesrep/all-orders', { user: req.user, farmers });
    } catch (err) {
        console.error(err);
        req.flash('error', 'Could not load form');
        res.redirect('/salesrep/dashboard');
    }
});

// POST: Sales Rep requests chicks for a farmer
router.post('/salesrep/new-order', ensureAuthenticated, ensureSalesRep, async (req, res) => {
    try {
        const {
            farmerId,
            farmerType,
            farmerAge,
            address,
            phoneNumber,
            chickType,
            chickCategory,
            quantity,
            requestedDate
        } = req.body;

        const maxQuantity = farmerType === 'starter' ? 100 : 500;
        if (quantity > maxQuantity) {
            req.flash('error', `Quantity cannot exceed ${maxQuantity} chicks for ${farmerType} farmers.`);
            return res.redirect('/salesrep/orders');
        }

        // Save the new chick order
        const newOrder = new chickOrder({
            salesRep: req.user._id,
            farmerId,
            farmerType,
            farmerAge,
            address,
            phoneNumber,
            chickType,
            chickCategory,
            quantity,
            requestedDate,
            status: 'pending'
        });

        await newOrder.save();

        // Send notification to manager
        const notification = new Notification({
            message: `New chick order from Sales Rep: ${req.user.name}`,
            type: 'info',
            user: req.user._id, // sales rep ID
            forRole: 'manager', // intended recipient role
            link: '/manager/salesrepOrders' // manager's orders page
        });

        await notification.save();

        req.flash('success', 'Chick request created successfully.');
        res.redirect('/salesrep/orders');
    } catch (err) {
        console.error('Error creating chick request:', err);
        req.flash('error', 'Failed to create chick request.');
        res.redirect('/salesrep/orders');
    }
});


// GET Orders for salesrep, grouped by status
router.get('/salesrep/orders', ensureAuthenticated, ensureSalesRep, async (req, res) => {
    try {
        const salesRepId = req.user._id;

        const farmers = await User.find({ role: 'farmer' });

        const pendingRequests = await chickOrder
            .find({ salesRep: salesRepId, status: 'pending' })
            .populate('farmerId', 'firstName lastName')
            .sort({ createdAt: -1 });

        const approvedRequests = await chickOrder
            .find({ salesRep: salesRepId, status: 'approved' })
            .populate('farmerId', 'firstName lastName')
            .sort({ createdAt: -1 });

        const dispatchedRequests = await chickOrder
            .find({ salesRep: salesRepId, status: 'dispatched' })
            .populate('farmerId', 'firstName lastName')
            .sort({ createdAt: -1 });

        const cancelledRequests = await chickOrder
            .find({ salesRep: salesRepId, status: 'cancelled' })
            .populate('farmerId', 'firstName lastName')
            .sort({ createdAt: -1 });

        res.render('salesrep/all-orders', {
            currentUser: req.user,
            farmers,
            pendingRequests,
            approvedRequests,
            dispatchedRequests,
            cancelledRequests,
        });
    } catch (err) {
        console.error('Error loading requests overview:', err);
        req.flash('error', 'Failed to load requests overview');
        res.redirect('/salesrep/dashboard');
    }
});


module.exports = router;