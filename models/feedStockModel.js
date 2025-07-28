const mongoose = require('mongoose');

const feedStockSchema = new mongoose.Schema({
    type: {
        type: String,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 0
    },
    stockDate: {
        type: Date,
        default: Date.now
    },
    source: {
        type: String,
        required: true
    }

});
module.exports = mongoose.model('FeedsStock', feedStockSchema);