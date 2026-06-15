// Manual mocks
const mockFind = () => {
    const m = {
        sort: () => m,
        select: () => m,
        skip: (s) => {
            m.lastSkip = s;
            return m;
        },
        limit: (l) => {
            m.lastLimit = l;
            return Promise.resolve([]);
        },
        lastSkip: null,
        lastLimit: null
    };
    return m;
};

const Payment = { find: mockFind };
const Redeem = { find: mockFind };
const Transfer = { find: mockFind };
const User = { findOne: () => Promise.resolve({ wallet: '0x123', toObject: () => ({}) }) };
const blockchainService = { getBalance: () => Promise.resolve('100.0') };

// Use a proxy-like approach to inject mocks into the router
const path = require('path');
const Module = require('module');
const originalRequire = Module.prototype.require;

Module.prototype.require = function(id) {
    if (id.endsWith('models/Payment')) return Payment;
    if (id.endsWith('models/Redeem')) return Redeem;
    if (id.endsWith('models/Transfer')) return Transfer;
    if (id.endsWith('models/User')) return User;
    if (id.endsWith('services/blockchain')) return blockchainService;
    // Mock express so we don't need it installed
    if (id === 'express') return { Router: () => ({ get: () => {}, post: () => {} }) };
    return originalRequire.apply(this, arguments);
};

const router = require('../routes/user');

// Find the handler manually from the exported router
// In Express 4, router is a function with a 'stack' property
// But since we mocked express, we need to be careful.
// Let's look at how user.js uses it:
// const router = express.Router();
// router.get('/transactions/:wallet', async (req, res) => { ... });

// Actually, I can just copy the logic or re-import after redefining express.Router
let capturedHandler;
const mockExpress = {
    Router: () => ({
        get: (path, handler) => {
            if (path === '/transactions/:wallet') capturedHandler = handler;
        },
        post: () => {}
    })
};

// Re-inject mock express
Module.prototype.require = function(id) {
    if (id.endsWith('models/Payment')) return Payment;
    if (id.endsWith('models/Redeem')) return Redeem;
    if (id.endsWith('models/Transfer')) return Transfer;
    if (id.endsWith('models/User')) return User;
    if (id.endsWith('services/blockchain')) return blockchainService;
    if (id === 'express') return mockExpress;
    return originalRequire.apply(this, arguments);
};

// Clear cache to re-evaluate with new mock
delete require.cache[require.resolve('../routes/user')];
require('../routes/user');

async function runTest() {
    console.log('🚀 Starting pagination verification test (dependency-free)...');

    if (!capturedHandler) {
        console.error('❌ Failed to capture route handler');
        process.exit(1);
    }

    // Test case 1: Custom page and limit
    const req1 = {
        params: { wallet: '0x123' },
        query: { page: '2', limit: '10' }
    };

    // We need fresh mocks for each run to check calls
    const p1 = mockFind();
    const r1 = mockFind();
    const t1 = mockFind();
    Payment.find = () => p1;
    Redeem.find = () => r1;
    Transfer.find = () => t1;

    const res1 = {
        json: (data) => {
            console.log('✅ Case 1: Received response');
            if (p1.lastSkip === 10 && p1.lastLimit === 10 &&
                r1.lastSkip === 10 && r1.lastLimit === 10 &&
                t1.lastSkip === 10 && t1.lastLimit === 10) {
                console.log('✅ Case 1: Skip (10) and Limit (10) applied correctly');
            } else {
                console.error(`❌ Case 1: Incorrect pagination. Skip: ${p1.lastSkip}, Limit: ${p1.lastLimit}`);
                process.exit(1);
            }
        },
        status: () => res1
    };

    await capturedHandler(req1, res1, () => {});

    // Test case 2: Defaults
    const req2 = {
        params: { wallet: '0x123' },
        query: {}
    };
    const p2 = mockFind();
    Payment.find = () => p2;

    const res2 = {
        json: (data) => {
            console.log('✅ Case 2: Received response');
            if (p2.lastSkip === 0 && p2.lastLimit === 1000) {
                console.log('✅ Case 2: Defaults Skip (0) and Limit (1000) applied correctly');
            } else {
                console.error(`❌ Case 2: Incorrect defaults. Skip: ${p2.lastSkip}, Limit: ${p2.lastLimit}`);
                process.exit(1);
            }
        },
        status: () => res2
    };

    await capturedHandler(req2, res2, () => {});

    console.log('🎉 All pagination tests passed!');
}

runTest().catch(err => {
    console.error('❌ Test failed with error:', err);
    process.exit(1);
});
