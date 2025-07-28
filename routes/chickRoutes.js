const express = require('express');
const router = express.Router();

const chickRequest = require('../models/ChicksModel');
const chickStock = require('../models/ChickStockModel');
const feedStock = require('../models/feedStockModel')

router.get('/requestForm', (req, res) => {
    res.render('chickRequest');
});

router.post('/requestForm', async (req, res) => {
    try {
        console.log(req.body);
        const newRequest = new chickRequest(req.body)
        await newRequest.save();
    } catch (error) {
        console.error(error);
        res.status(400).render('chickRequest');
    }

});

//Chick stock-in route
router.get('/manager/add-stock', (req, res) => {
    res.render('manager/stock');
});

router.post('/manager/add-stock', async (req, res) => {
    try {
        console.log(req.body);
        const newChickStock = new chickStock(req.body);
        await newChickStock.save();
    } catch (error) {
        console.error(error);
        res.status(404).render('manager/stock');
    }
});

//Feed Stock Route
router.get('/feedStock', (req, res) => {
    res.render('feedStock');
});

router.post('/feedStock', async (req, res) => {
    try {
        console.log(req.body);
        const newfeedStock = new feedStock(req.body);
        await newfeedStock.save();
    } catch (error) {
        console.error(error);
        res.status(404).render('feedStock');
    }
});





module.exports = router;