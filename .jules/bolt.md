## 2025-05-15 - [BlockchainService Optimization]
**Learning:** Sequential RPC calls in `BlockchainService` (e.g., `balanceOf` followed by `decimals`) and redundant calls to `decimals()` across different methods introduce unnecessary latency (~50% reduction possible via parallelization and caching).
**Action:** Implement lazy-loading cache for token decimals and use `Promise.all` for independent blockchain queries.
