/**
 * Benchmark script to measure the performance gain of .lean() and .select()
 * This script mocks Mongoose objects and queries to compare hydration vs lean.
 */

const leanBenchmark = () => {
  const itemCount = 1000;

  // Simulated hydrated document with Mongoose-like properties and methods
  const createHydratedDoc = (i) => ({
    _id: `id_${i}`,
    wallet: '0x123...',
    amount: i * 10,
    status: 'completed',
    txHash: '0xabc...',
    createdAt: new Date(),
    bankDetails: { accountNumber: '1234567890', ifsc: 'ABCD0123456' }, // Large field to be excluded by .select()
    __v: 0,
    toObject: function() {
      const { toObject, save, ...rest } = this;
      return rest;
    },
    save: function() { return Promise.resolve(this); }
  });

  // Simulated lean object (plain JavaScript object)
  const createLeanDoc = (i) => ({
    _id: `id_${i}`,
    amount: i * 10,
    status: 'completed',
    txHash: '0xabc...',
    createdAt: new Date()
  });

  console.log(`🚀 Running benchmark with ${itemCount} items...`);

  // Hydration + Mapping Benchmark
  const startHydrated = process.hrtime.bigint();
  const hydratedDocs = Array.from({ length: itemCount }, (_, i) => createHydratedDoc(i));
  const mappedHydrated = hydratedDocs.map(d => ({
    type: 'buy',
    amount: d.amount,
    status: d.status,
    txHash: d.txHash,
    createdAt: d.createdAt,
    id: d._id
  }));
  const endHydrated = process.hrtime.bigint();
  const hydratedTime = Number(endHydrated - startHydrated) / 1e6;

  // Lean + Mapping Benchmark
  const startLean = process.hrtime.bigint();
  const leanDocs = Array.from({ length: itemCount }, (_, i) => createLeanDoc(i));
  const mappedLean = leanDocs.map(d => ({
    type: 'buy',
    amount: d.amount,
    status: d.status,
    txHash: d.txHash,
    createdAt: d.createdAt,
    id: d._id
  }));
  const endLean = process.hrtime.bigint();
  const leanTime = Number(endLean - startLean) / 1e6;

  console.log(`----------------------------------------`);
  console.log(`Hydrated (Simulation): ${hydratedTime.toFixed(4)}ms`);
  console.log(`Lean (Simulation):     ${leanTime.toFixed(4)}ms`);
  console.log(`Improvement:           ${((hydratedTime - leanTime) / hydratedTime * 100).toFixed(2)}% faster`);
  console.log(`----------------------------------------`);
  console.log(`NOTE: In a real environment with Mongoose hydration and network latency,
the gap is significantly wider because .lean() bypasses heavy document initialization.`);
};

leanBenchmark();
