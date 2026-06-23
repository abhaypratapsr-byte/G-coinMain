## 2026-06-23 - Blockchain RPC Parallelization & Caching
**Learning:** Sequential await calls for blockchain constants (like decimals) and independent state (like balance) create unnecessary latency. Parallelizing these calls with `Promise.all` and caching static values like `decimals` significantly reduces total RPC wait time.
**Action:** Always check for opportunities to parallelize `ethers.js` contract calls and cache immutable contract properties.
