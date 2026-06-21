## 2025-05-15 - [BlockchainService Decimals Caching]
**Learning:** Token decimals are immutable in ERC20 and frequently used for unit conversion in backend services. Fetching them via RPC on every operation adds unnecessary latency and overhead.
**Action:** Always cache immutable contract properties like `decimals` after the first fetch to reduce RPC calls and improve response times for transaction-heavy endpoints.

## 2025-05-15 - [Parallelizing RPC Calls]
**Learning:** Sequential awaits for independent contract read calls (like `paused()`, `totalSupply()`, etc.) create a "waterfall" effect, increasing overall request latency linearly.
**Action:** Group all independent contract read calls into a single `Promise.all()` to execute them in parallel, reducing the total latency to that of the slowest single call.
