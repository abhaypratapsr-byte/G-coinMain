const { ethers } = require('ethers');
const blockchainService = require('./services/blockchain');

// Mock implementation of BlockchainService for benchmarking
async function runBenchmark(name) {
  console.log(`\n--- Benchmarking: ${name} ---`);

  let rpcCalls = 0;
  const mockLatency = 100; // 100ms simulated latency per RPC call

  const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  // Mock contract
  const mockContract = {
    decimals: async () => { rpcCalls++; await delay(mockLatency); return 18; },
    balanceOf: async () => { rpcCalls++; await delay(mockLatency); return ethers.parseUnits('100', 18); },
    paused: async () => { rpcCalls++; await delay(mockLatency); return false; },
    maxSupply: async () => { rpcCalls++; await delay(mockLatency); return ethers.parseUnits('1000000', 18); },
    totalSupply: async () => { rpcCalls++; await delay(mockLatency); return ethers.parseUnits('500000', 18); },
    minRedeemAmount: async () => { rpcCalls++; await delay(mockLatency); return ethers.parseUnits('10', 18); },
    kycRequired: async () => { rpcCalls++; await delay(mockLatency); return true; },
  };

  // Inject mock
  blockchainService.contract = mockContract;
  blockchainService.initialized = true;

  // Benchmark getBalance
  rpcCalls = 0;
  let start = Date.now();
  await blockchainService.getBalance('0x123');
  let end = Date.now();
  console.log(`getBalance (first call): ${end - start}ms, RPC calls: ${rpcCalls}`);

  rpcCalls = 0;
  start = Date.now();
  await blockchainService.getBalance('0x123');
  end = Date.now();
  console.log(`getBalance (second call): ${end - start}ms, RPC calls: ${rpcCalls}`);

  // Benchmark getContractStatus
  rpcCalls = 0;
  start = Date.now();
  await blockchainService.getContractStatus();
  end = Date.now();
  console.log(`getContractStatus: ${end - start}ms, RPC calls: ${rpcCalls}`);
}

async function main() {
  try {
    await runBenchmark('Baseline');
  } catch (err) {
    console.error(err);
  }
}

main();
