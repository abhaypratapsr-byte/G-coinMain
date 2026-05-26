const express = require('express');
const router = express.Router();
const Payment = require('../models/Payment');
const Redeem = require('../models/Redeem');
const Transfer = require('../models/Transfer');
const User = require('../models/User');
const blockchainService = require('../services/blockchain');

// Get user profile and stats
router.get('/profile/:wallet', async (req, res) => {
  try {
    const { wallet } = req.params;
    const walletLower = wallet.toLowerCase();

    // BOLT OPTIMIZATION: Using .lean() for faster lookup
    let user = await User.findOne({ wallet: walletLower }).lean();
    
    if (!user) {
      user = {
        wallet: walletLower,
        totalMinted: 0,
        totalRedeemed: 0,
        totalTransferred: 0
      };
    }

    // Get current blockchain balance
    const balance = await blockchainService.getBalance(walletLower);

    res.json({
      success: true,
      profile: {
        ...user.toObject ? user.toObject() : user,
        currentBalance: parseFloat(balance)
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
      error: error.message
    });
  }
});

// Get all transactions for a wallet
router.get('/transactions/:wallet', async (req, res) => {
  try {
    const { wallet } = req.params;
    const walletLower = wallet.toLowerCase();

    console.log(`📋 Fetching transactions for wallet: ${walletLower}`);

    // BOLT OPTIMIZATION: Using .lean() to skip Mongoose document hydration
    // and adding a limit to prevent fetching unbounded data.
    const [payments, redeems, transfers] = await Promise.all([
      Payment.find({ wallet: walletLower }).sort({ createdAt: -1 }).limit(100).lean(),
      Redeem.find({ wallet: walletLower }).sort({ createdAt: -1 }).select('-bankDetails').limit(100).lean(),
      Transfer.find({
        $or: [{ from: walletLower }, { to: walletLower }]
      }).sort({ createdAt: -1 }).limit(100).lean()
    ]);

    console.log(`  Payments: ${payments.length}, Redeems: ${redeems.length}, Transfers: ${transfers.length}`);

    // BOLT OPTIMIZATION: Pre-calculate timestamps to avoid redundant Date creation in sort
    const allTransactions = [
      ...payments.map(p => ({
        type: 'buy',
        amount: p.gcoinAmount || p.amount,
        status: p.status,
        txHash: p.txHash,
        createdAt: p.createdAt,
        timestamp: p.createdAt ? new Date(p.createdAt).getTime() : 0,
        id: p._id
      })),
      ...redeems.map(r => ({
        type: 'redeem',
        amount: r.amount,
        status: r.status,
        txHash: r.burnTxHash,
        createdAt: r.createdAt,
        timestamp: r.createdAt ? new Date(r.createdAt).getTime() : 0,
        id: r._id
      })),
      ...transfers.map(t => ({
        type: t.from === walletLower ? 'transfer_sent' : 'transfer_received',
        amount: t.amount,
        status: t.status,
        txHash: t.txHash,
        from: t.from,
        to: t.to,
        createdAt: t.createdAt,
        timestamp: t.createdAt ? new Date(t.createdAt).getTime() : 0,
        id: t._id
      }))
    ];

    // BOLT OPTIMIZATION: Sort using pre-calculated numeric timestamps (O(n log n) vs O(n log n * Date creation))
    allTransactions.sort((a, b) => b.timestamp - a.timestamp);

    console.log(`✅ Returning ${allTransactions.length} total transactions for ${walletLower}`);

    res.json({
      success: true,
      transactions: allTransactions,
      count: allTransactions.length
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions',
      error: error.message
    });
  }
});

// DEBUG: Get all payments in DB (admin only)
router.get('/debug/all-payments', async (req, res) => {
  try {
    const payments = await Payment.find({}).limit(20).sort({ createdAt: -1 });
    res.json({
      success: true,
      count: payments.length,
      payments: payments.map(p => ({
        wallet: p.wallet,
        amount: p.amount,
        status: p.status,
        txHash: p.txHash,
        createdAt: p.createdAt,
        orderId: p.orderId
      }))
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;