/**
 * Verification script to ensure transaction mapping still works correctly with lean objects.
 */

const assert = (condition, message) => {
  if (!condition) {
    console.error(`❌ Assertion Failed: ${message}`);
    process.exit(1);
  }
};

const verifyMapping = () => {
  console.log('🔍 Verifying transaction mapping logic...');

  // Mocked lean data from database
  const payments = [{ _id: 'p1', gcoinAmount: 100, status: 'completed', txHash: '0x1', createdAt: new Date() }];
  const redeems = [{ _id: 'r1', amount: 50, status: 'pending', burnTxHash: '0x2', createdAt: new Date() }];
  const transfers = [{ _id: 't1', from: '0xabc', to: '0xdef', amount: 30, status: 'confirmed', txHash: '0x3', createdAt: new Date() }];

  const walletLower = '0xabc';

  // Logic extracted from gcoin-backend/routes/user.js
  const allTransactions = [
    ...payments.map(p => ({
      type: 'buy',
      amount: p.gcoinAmount || p.amount,
      status: p.status,
      txHash: p.txHash,
      createdAt: p.createdAt,
      id: p._id
    })),
    ...redeems.map(r => ({
      type: 'redeem',
      amount: r.amount,
      status: r.status,
      txHash: r.burnTxHash,
      createdAt: r.createdAt,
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
      id: t._id
    }))
  ];

  // Assertions
  assert(allTransactions.length === 3, 'Total transactions count mismatch');

  const p = allTransactions.find(t => t.id === 'p1');
  assert(p.type === 'buy' && p.amount === 100 && p.txHash === '0x1', 'Payment mapping failed');

  const r = allTransactions.find(t => t.id === 'r1');
  assert(r.type === 'redeem' && r.amount === 50 && r.txHash === '0x2', 'Redeem mapping failed');

  const t = allTransactions.find(t => t.id === 't1');
  assert(t.type === 'transfer_sent' && t.amount === 30 && t.from === '0xabc', 'Transfer mapping failed');

  console.log('✅ Mapping logic verified successfully!');
};

verifyMapping();
