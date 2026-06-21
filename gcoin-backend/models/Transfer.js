const mongoose = require('mongoose');

const transferSchema = new mongoose.Schema({
  from: {
    type: String,
    required: true,
    lowercase: true
  },
  to: {
    type: String,
    required: true,
    lowercase: true
  },
  amount: {
    type: Number,
    required: true
  },
  txHash: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'failed'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// BOLT ⚡ OPTIMIZATION: Indexes for transaction history queries.
// Speeds up GET /api/user/transactions/:wallet for both incoming and outgoing transfers.
transferSchema.index({ from: 1, createdAt: -1 });
transferSchema.index({ to: 1, createdAt: -1 });

module.exports = mongoose.model('Transfer', transferSchema);