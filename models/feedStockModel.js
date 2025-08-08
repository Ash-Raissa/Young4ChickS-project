const mongoose = require('mongoose');

const feedStockSchema = new mongoose.Schema({
    feedType: {
        type: String,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 0
    },
    stockDate: {
        type: Date
    },
    source: {
        type: String,
        required: true
    }

});
module.exports = mongoose.model('FeedStock', feedStockSchema);