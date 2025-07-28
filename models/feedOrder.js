const mongoose = require('mongoose');

const feedOrderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['starter', 'grower', 'finisher'],
    required: true
  },
  bags: {
    type: Number,
    required: true,
    min: 1,
    max: 2
  },
  amountPaid: {
    type: Number,
    required: true,
    min: 0
  },
  amountDue: {
    type: Number,
    min: 0,
    required: true
  },
  dateRequested: {
    type: Date,
    default: Date.now
  },
  dueDate: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('FeedOrder', feedOrderSchema);