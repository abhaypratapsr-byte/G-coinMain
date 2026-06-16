const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

// Mock BlockchainService for profiling getDecimals
class MockBlockchainService {
  constructor() {
    this.initialized = false;
    this.decimalsValue = 6;
  }

  async initialize() {
    if (this.initialized) return;
    // Simulate some initialization delay
    await new Promise(resolve => setTimeout(resolve, 50));
    this.initialized = true;
  }

  async getDecimals() {
    await this.initialize();
    // Simulate RPC call delay (e.g., 100ms)
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.decimalsValue;
  }

  async getBalance(address) {
    await this.initialize();
    const balance = ethers.parseUnits("100", await this.getDecimals());
    const decimals = await this.getDecimals();
    return ethers.formatUnits(balance, decimals);
  }
}

class OptimizedBlockchainService {
  constructor() {
    this.initialized = false;
    this.decimalsValue = 6;
    this.cachedDecimals = null;
  }

  async initialize() {
    if (this.initialized) return;
    await new Promise(resolve => setTimeout(resolve, 50));
    this.initialized = true;
  }

  async getDecimals() {
    if (this.cachedDecimals !== null) return this.cachedDecimals;
    await this.initialize();
    await new Promise(resolve => setTimeout(resolve, 100));
    this.cachedDecimals = this.decimalsValue;
    return this.cachedDecimals;
  }

  async getBalance(address) {
    await this.initialize();
    const decimals = await this.getDecimals();
    const balance = ethers.parseUnits("100", decimals);
    return ethers.formatUnits(balance, decimals);
  }
}

async function profile() {
  const mock = new MockBlockchainService();
  const optimized = new OptimizedBlockchainService();

  console.log("--- Profiling Original Service ---");
  let start = Date.now();
  for (let i = 0; i < 5; i++) {
    await mock.getBalance("0x123");
  }
  let end = Date.now();
  console.log(`Original total time (5 calls): ${end - start}ms`);
  console.log(`Original avg time per call: ${(end - start) / 5}ms`);

  console.log("\n--- Profiling Optimized Service ---");
  start = Date.now();
  for (let i = 0; i < 5; i++) {
    await optimized.getBalance("0x123");
  }
  end = Date.now();
  console.log(`Optimized total time (5 calls): ${end - start}ms`);
  console.log(`Optimized avg time per call: ${(end - start) / 5}ms`);
}

profile().catch(console.error);
