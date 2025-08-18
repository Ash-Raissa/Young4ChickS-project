const mongoose = require('mongoose');

const chickRequestSchema = new mongoose.Schema({
  salesRep: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  farmerType: {
    type: String,
    enum: ['starter', 'returning'],

  },
  unitPrice: {
    type: Number,
    default: 1650
  },
  address: {
    type: String

  },
  phoneNumber: {
    type: String

  },
  farmerAge: {
    type: Number,
    min: 18,
    max: 30,
  },
  chickCategory: {
    type: String,
    enum: ['exotic', 'local'],

  },
  chickType: {
    type: String,
    enum: ['broiler', 'layer'],

  },
  quantity: {
    type: Number,
    min: 1,
    max: 500,
    required: true,
  },
  requestedDate: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'dispatched'],
    default: 'pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});




module.exports = mongoose.model('chickOrder', chickRequestSchema);