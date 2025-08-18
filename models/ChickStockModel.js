const mongoose = require("mongoose");

const chickStockSchema = new mongoose.Schema({
    chickType: {
        type: String,
        enum: ['broiler', 'layer'],
        required: true
    },
    chickCategory: {
        type: String,
        enum: ['exotic', 'local'],
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 0
    },
    arrivalDate: {
        type: Date,
        required: true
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