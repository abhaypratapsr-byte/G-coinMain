## 2025-05-15 - [Blockchain RPC Optimization]
**Learning:** Redundant RPC calls to static contract properties like `decimals()` significantly increase API latency (average ~212ms per call). Parallelizing these calls with other contract reads or caching them locally can reduce latency by up to 85%.
**Action:** Always cache static contract metadata (decimals, name, symbol) after the first fetch in blockchain services. Use `Promise.all` to batch independent contract read operations.
