const { ethers } = require('ethers');
const assert = require('assert');

// Mock Delay function
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Mock Contract
class MockContract {
  constructor(delayMs = 100) {
    this.delayMs = delayMs;
    this.calls = 0;
  }

  async decimals() {
    this.calls++;
    await delay(this.delayMs);
    return 18;
  }

  async balanceOf(address) {
    this.calls++;
    await delay(this.delayMs);
    return ethers.parseUnits("100", 18);
  }

  async paused() { this.calls++; await delay(this.delayMs); return false; }
  async maxSupply() { this.calls++; await delay(this.delayMs); return ethers.parseUnits("1000000", 18); }
  async totalSupply() { this.calls++; await delay(this.delayMs); return ethers.parseUnits("500000", 18); }
  async minRedeemAmount() { this.calls++; await delay(this.delayMs); return ethers.parseUnits("10", 18); }
  async kycRequired() { this.calls++; await delay(this.delayMs); return true; }
}

// We will test the logic by injecting the mock contract into a simulated BlockchainService
class SimulatedBlockchainService {
  constructor(contract) {
    this.contract = contract;
    this.initialized = true;
    this.cachedDecimals = null; // BOLT: Optimization 1
  }

  async initialize() { return; }

  // ORIGINAL getDecimals
  async getDecimalsOriginal() {
    await this.initialize();
    return await this.contract.decimals();
  }

  // OPTIMIZED getDecimals
  async getDecimalsOptimized() {
    await this.initialize();
    if (this.cachedDecimals !== null) return this.cachedDecimals;
    this.cachedDecimals = await this.contract.decimals();
    return this.cachedDecimals;
  }

  // ORIGINAL getBalance
  async getBalanceOriginal(address) {
    await this.initialize();
    try {
      const balance = await this.contract.balanceOf(address);
      const decimals = await this.getDecimalsOriginal();
      return ethers.formatUnits(balance, decimals);
    } catch (error) {
      throw error;
    }
  }

  // OPTIMIZED getBalance
  async getBalanceOptimized(address) {
    await this.initialize();
    try {
      // BOLT: Parallelize balanceOf and getDecimals
      const [balance, decimals] = await Promise.all([
        this.contract.balanceOf(address),
        this.getDecimalsOptimized()
      ]);
      return ethers.formatUnits(balance, decimals);
    } catch (error) {
      throw error;
    }
  }

  // ORIGINAL getContractStatus
  async getContractStatusOriginal() {
    await this.initialize();
    const [paused, maxSupply, totalSupply, minRedeem, kycRequired] = await Promise.all([
      this.contract.paused(),
      this.contract.maxSupply(),
      this.contract.totalSupply(),
      this.contract.minRedeemAmount(),
      this.contract.kycRequired()
    ]);
    const decimals = await this.getDecimalsOriginal();
    return {
      paused,
      maxSupply: ethers.formatUnits(maxSupply, decimals),
      totalSupply: ethers.formatUnits(totalSupply, decimals),
      minRedeem: ethers.formatUnits(minRedeem, decimals),
      kycRequired
    };
  }

  // OPTIMIZED getContractStatus
  async getContractStatusOptimized() {
    await this.initialize();
    // BOLT: Include getDecimals in the Promise.all
    const [paused, maxSupply, totalSupply, minRedeem, kycRequired, decimals] = await Promise.all([
      this.contract.paused(),
      this.contract.maxSupply(),
      this.contract.totalSupply(),
      this.contract.minRedeemAmount(),
      this.contract.kycRequired(),
      this.getDecimalsOptimized()
    ]);
    return {
      paused,
      maxSupply: ethers.formatUnits(maxSupply, decimals),
      totalSupply: ethers.formatUnits(totalSupply, decimals),
      minRedeem: ethers.formatUnits(minRedeem, decimals),
      kycRequired
    };
  }
}

async function runBenchmark() {
  const DELAY = 100;
  const mockContract = new MockContract(DELAY);
  const service = new SimulatedBlockchainService(mockContract);

  console.log(`🚀 Starting benchmark with ${DELAY}ms simulated RPC latency...\n`);

  // Test getBalance
  console.log("--- getBalance ---");
  const start1 = Date.now();
  await service.getBalanceOriginal("0x123");
  const end1 = Date.now();
  console.log(`Original: ${end1 - start1}ms (Expected ~200ms)`);

  const start2 = Date.now();
  await service.getBalanceOptimized("0x123");
  const end2 = Date.now();
  console.log(`Optimized (1st call): ${end2 - start2}ms (Expected ~100ms)`);

  const start3 = Date.now();
  await service.getBalanceOptimized("0x123");
  const end3 = Date.now();
  console.log(`Optimized (2nd call, cached): ${end3 - start3}ms (Expected ~100ms)`);

  // Test getContractStatus
  console.log("\n--- getContractStatus ---");
  service.cachedDecimals = null; // reset for fair comparison
  const start4 = Date.now();
  await service.getContractStatusOriginal();
  const end4 = Date.now();
  console.log(`Original: ${end4 - start4}ms (Expected ~200ms)`);

  service.cachedDecimals = null; // reset
  const start5 = Date.now();
  await service.getContractStatusOptimized();
  const end5 = Date.now();
  console.log(`Optimized: ${end5 - start5}ms (Expected ~100ms)`);

  console.log("\n✅ Benchmark completed.");
}

runBenchmark().catch(console.error);
