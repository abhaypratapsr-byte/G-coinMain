const assert = require('assert');
const path = require('path');
const fs = require('fs');

// Mock process.env
process.env.RPC_URL = 'http://localhost:8545';
process.env.PRIVATE_KEY = '0x1234567890123456789012345678901234567890123456789012345678901234';
process.env.CONTRACT_ADDRESS = '0x1234567890123456789012345678901234567890';

// Mock ethers
const mockContract = {
    decimals: async () => {
        console.log('--- Contract decimals() called ---');
        mockContract.decimalsCallCount++;
        return BigInt(18);
    },
    decimalsCallCount: 0
};

const mockProvider = {
    getNetwork: async () => {
        console.log('--- Provider getNetwork() called ---');
        mockProvider.getNetworkCallCount++;
        return { name: 'mock', chainId: 1337 };
    },
    getNetworkCallCount: 0
};

const mockWallet = {
    address: '0xMockWalletAddress'
};

function MockJsonRpcProvider() {
    console.log('--- Mock JsonRpcProvider constructor called ---');
    return mockProvider;
}

function MockWallet() {
    console.log('--- Mock Wallet constructor called ---');
    return mockWallet;
}

function MockContract() {
    console.log('--- Mock Contract constructor called ---');
    return mockContract;
}

const mockEthers = {
    ethers: {
        JsonRpcProvider: MockJsonRpcProvider,
        Wallet: MockWallet,
        Contract: MockContract
    }
};

// We must bypass the standard require for 'ethers' and 'dotenv' in the service
const serviceFilePath = path.join(__dirname, '../gcoin-backend/services/blockchain.js');
let serviceCode = fs.readFileSync(serviceFilePath, 'utf8');

// Create a wrapper that provides these mocks
const require_mock = (name) => {
    if (name === 'ethers') return mockEthers;
    if (name === 'dotenv') return { config: () => {} };
    return require(name);
};

// Use eval (safe here as it's a test on our own code) or a Function constructor to load the service
const moduleWrapper = new Function('require', 'module', 'exports', '__dirname', serviceCode);

const mockModule = { exports: {} };
moduleWrapper(require_mock, mockModule, mockModule.exports, path.dirname(serviceFilePath));

const blockchainService = mockModule.exports;

async function testConcurrentInit() {
    console.log('Testing concurrent initialization...');
    mockProvider.getNetworkCallCount = 0;

    // Call initialize multiple times concurrently
    await Promise.all([
        blockchainService.initialize(),
        blockchainService.initialize(),
        blockchainService.initialize()
    ]);

    assert.strictEqual(mockProvider.getNetworkCallCount, 1, 'getNetwork should only be called once');
    console.log('✅ Concurrent initialization test passed');
}

async function testDecimalsCaching() {
    console.log('Testing decimals caching...');
    mockContract.decimalsCallCount = 0;

    const d1 = await blockchainService.getDecimals();
    const d2 = await blockchainService.getDecimals();
    const d3 = await blockchainService.getDecimals();

    assert.strictEqual(d1, 18);
    assert.strictEqual(d2, 18);
    assert.strictEqual(d3, 18);
    assert.strictEqual(mockContract.decimalsCallCount, 1, 'contract.decimals() should only be called once');
    console.log('✅ Decimals caching test passed');
}

async function runTests() {
    try {
        await testConcurrentInit();
        await testDecimalsCaching();
        console.log('🚀 All tests passed!');
    } catch (error) {
        console.error('❌ Test failed:', error);
        process.exit(1);
    }
}

runTests();
