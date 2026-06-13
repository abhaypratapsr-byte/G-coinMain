## 2025-05-15 - [BlockchainService Optimization]
**Learning:** Initializing blockchain services concurrently without a singleton promise pattern can lead to race conditions and redundant resource consumption. Additionally, frequently querying static contract data like `decimals` adds unnecessary latency (50-100ms) to every transaction-related request.
**Action:** Always use a singleton promise pattern for service initialization and cache immutable contract constants after the first retrieval.
