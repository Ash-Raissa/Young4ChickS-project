const mongoose = require('mongoose');

const requestSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    farmerAge: {
        type: Number,
        required: true
    },
    farmerType: {
        type: String,
        required: true,
        enum: ['starter', 'returning']
    },
    quantity: {
        type: Number,
        min: 1,
        required: true
    },
    chickType: {
        type: String,
        enum: ['Broilers', 'Layers'],
        required: true
    },
    chickCategory: {
        type: String,
        enum: ['Exotic', 'Local'],
        required: true
    },
    unitPrice: {
        type: Number,
        default: 1650
    },
    totalPrice: {
        type: Number,
    },
    phoneNumber: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    address: {
        type: String,
        required: true
    },
    dateRequested: {
        type: Date,
        default: Date.now,
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'dispatched', 'canceled'],
        default: 'pending'
    },
    approvedDate: Date,
    dispatchedDate: Date,
    canceledDate: Date,
    rejectionReason: String
}, {
    timestamps: true,
});
module.exports = mongoose.model('chickRequest', requestSchema);