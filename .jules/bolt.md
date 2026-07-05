## 2026-07-05 - [Parallelizing RPC Calls in BlockchainService]
**Learning:** Parallelizing independent RPC calls using `Promise.all` can reduce latency by approximately 50% when multiple contract reads are involved. Caching static values like `decimals` further eliminates redundant network requests.
**Action:** Always check for opportunities to parallelize independent `await` calls, especially in blockchain service layers where RPC latency is a significant factor.
