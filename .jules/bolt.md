## 2025-01-24 - Parallelize RPC calls and cache decimals in BlockchainService
**Learning:** Sequential RPC calls in `ethers` significantly increase latency. Fetching `decimals()` on every balance check is redundant and doubles the latency of simple balance lookups.
**Action:** Use `Promise.all` to parallelize independent contract reads and implement a simple instance-level cache for static values like token decimals.
