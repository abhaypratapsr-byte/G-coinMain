// Mock BlockchainService for benchmarking
class MockBlockchainService {
  constructor() {
    this.initialized = false;
    this.cachedDecimals = null;
  }

  async initialize() {
    if (this.initialized) return;
    // Simulate some init delay
    await new Promise(resolve => setTimeout(resolve, 50));
    this.initialized = true;
  }

  // Original implementation (simulated)
  async getDecimalsOriginal() {
    await this.initialize();
    // Simulate RPC call
    await new Promise(resolve => setTimeout(resolve, 100));
    return 18;
  }

  async getBalanceOriginal(address) {
    await this.initialize();
    // RPC call 1
    const balance = 1000n * 10n**18n;
    await new Promise(resolve => setTimeout(resolve, 100));
    // RPC call 2
    const decimals = await this.getDecimalsOriginal();
    return balance;
  }

  // Optimized implementation
  async getDecimalsOptimized() {
    await this.initialize();
    if (this.cachedDecimals !== null) return this.cachedDecimals;

    // Simulate RPC call
    await new Promise(resolve => setTimeout(resolve, 100));
    this.cachedDecimals = 18;
    return this.cachedDecimals;
  }

  async getBalanceOptimized(address) {
    await this.initialize();
    const [balance, decimals] = await Promise.all([
      (async () => {
        await new Promise(resolve => setTimeout(resolve, 100));
        return 1000n * 10n**18n;
      })(),
      this.getDecimalsOptimized()
    ]);
    return balance;
  }
}

async function runBenchmark() {
  const service = new MockBlockchainService();

  console.log('--- Benchmarking Original ---');
  const startOrig = Date.now();
  for (let i = 0; i < 5; i++) {
    await service.getBalanceOriginal('0x123');
  }
  const endOrig = Date.now();
  console.log(`Original took: ${endOrig - startOrig}ms`);

  // Reset for optimized
  service.initialized = false;
  service.cachedDecimals = null;

  console.log('\n--- Benchmarking Optimized ---');
  const startOpt = Date.now();
  for (let i = 0; i < 5; i++) {
    await service.getBalanceOptimized('0x123');
  }
  const endOpt = Date.now();
  console.log(`Optimized took: ${endOpt - startOpt}ms`);

  const improvement = ((endOrig - startOrig) - (endOpt - startOpt)) / (endOrig - startOrig) * 100;
  console.log(`\nImprovement: ${improvement.toFixed(2)}%`);
}

runBenchmark().catch(console.error);
