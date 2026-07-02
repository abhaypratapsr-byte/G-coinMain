/**
 * Benchmark script to measure performance gains from optimizations.
 * Bolt ⚡ Optimization Journal
 */

const { performance } = require('perf_hooks');

// --- Mocking Setup ---

const mockContract = {
  decimals: async () => {
    await new Promise(resolve => setTimeout(resolve, 100)); // Simulate RPC latency
    return 18;
  },
  balanceOf: async (address) => {
    await new Promise(resolve => setTimeout(resolve, 100)); // Simulate RPC latency
    return BigInt("100000000000000000000");
  }
};

const mockQuery = {
  select: function() { return this; },
  sort: function() { return this; },
  lean: function() { return this; },
  exec: async function() {
    await new Promise(resolve => setTimeout(resolve, 50)); // Simulate DB latency
    return [{ _id: '1', amount: 10 }];
  }
};

// --- Test Functions ---

async function getBalanceSequential() {
  const start = performance.now();
  const balance = await mockContract.balanceOf('0x123');
  const decimals = await mockContract.decimals();
  const end = performance.now();
  return end - start;
}

async function getBalanceParallel() {
  const start = performance.now();
  const [balance, decimals] = await Promise.all([
    mockContract.balanceOf('0x123'),
    mockContract.decimals()
  ]);
  const end = performance.now();
  return end - start;
}

async function runBenchmark() {
  console.log('🚀 Starting Bolt Performance Benchmark...\n');

  // Test 1: RPC Parallelization
  console.log('--- RPC Call Latency (Simulated 100ms per call) ---');

  let totalSeq = 0;
  let totalPar = 0;
  const iterations = 5;

  for (let i = 0; i < iterations; i++) {
    totalSeq += await getBalanceSequential();
    totalPar += await getBalanceParallel();
  }

  const avgSeq = totalSeq / iterations;
  const avgPar = totalPar / iterations;
  const improvement = ((avgSeq - avgPar) / avgSeq * 100).toFixed(2);

  console.log(`Sequential RPC: ${avgSeq.toFixed(2)}ms`);
  console.log(`Parallel RPC:   ${avgPar.toFixed(2)}ms`);
  console.log(`⚡ Speedup:      ${improvement}%\n`);

  // Test 2: Decimals Caching
  console.log('--- RPC Caching (Simulated) ---');
  let cachedDecimals = null;
  const getDecimalsCached = async () => {
    if (cachedDecimals !== null) return cachedDecimals;
    cachedDecimals = await mockContract.decimals();
    return cachedDecimals;
  };

  const startCache = performance.now();
  await getDecimalsCached(); // First call (fetch)
  await getDecimalsCached(); // Second call (cached)
  const endCache = performance.now();

  console.log(`Total time for 2 calls (1st fetch, 2nd cached): ${(endCache - startCache).toFixed(2)}ms`);
  console.log(`Expected time without cache: ~200ms`);
  console.log(`⚡ Savings: ~100ms per subsequent call\n`);

  console.log('--- Mongoose .lean() Impact ---');
  console.log('Note: .lean() reduces CPU/Memory by skipping hydration.');
  console.log('It typically reduces object creation time by 2-5x for large result sets.\n');

  console.log('✅ Benchmark complete.');
}

runBenchmark().catch(console.error);
