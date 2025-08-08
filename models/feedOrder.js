const mongoose = require('mongoose')

const feedOrderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  feedType: { 
    type: String,
    enum: ['starter', 'grower', 'finisher'],
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Minimum 1 bag required']
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'dispatched', 'canceled'],
    default: 'pending'
  },
  unitPrice: {
    type: Number,
    default: 50000,
    min: 0
  },
  amountPaid: {
    type: Number,
    default: 0,
    min: 0
  },
  dateRequested: {
    type: Date,
    default: Date.now
  },
  approvedDate: Date,
  dispatchedDate: Date,
  canceledDate: Date,
  rejectionReason: String
}, { timestamps: true });

module.exports = mongoose.models.FeedOrder || mongoose.model('FeedOrder', feedOrderSchema);
