## 2025-07-04 - [BlockchainService] Parallelization and Caching
**Learning:** Sequential RPC calls for balance and decimals add unnecessary latency. Since decimals are constant, caching them saves one RPC call per balance check. Parallelizing remaining RPC calls (e.g. balance, paused, supply) further reduces total execution time to the slowest single call.
**Action:** Always parallelize independent contract property reads and cache immutable values like `decimals`.
