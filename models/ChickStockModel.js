const mongoose = require("mongoose");

const chickStockSchema = new mongoose.Schema({
    
    category: {
        type: String,
        required: true
    },
    type: {
        type: String,
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 0
    },
    arrivalDate: {
        type: Date,
        required: true,
        default: Date.now
    },
    ageInDays: {
        type: Number,
        required: true
    },
    source: {
        type: String,
        required: true
    }
});

module.exports = mongoose.model('ChicksStock', chickStockSchema);