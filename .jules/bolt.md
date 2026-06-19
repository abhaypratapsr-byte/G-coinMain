## 2026-06-19 - Optimized Decimal Retrieval & Database Indexing
**Learning:** Frequent RPC calls for immutable contract data like `decimals()` add unnecessary latency. Similarly, querying transaction history across multiple collections (Payment, Redeem, Transfer) without indexes on `wallet`/`from`/`to` fields leads to O(n) full collection scans as the database grows.
**Action:** Always cache immutable blockchain data after the first fetch and ensure compound indexes are present on fields used in `find().sort()` operations to maintain O(log n) query performance.
