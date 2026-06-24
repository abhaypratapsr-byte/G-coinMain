## 2026-06-24 - [Blockchain RPC & Caching Optimization]
**Learning:** Sequential RPC calls for immutable data (like token decimals) and independent state (like balance and status) create unnecessary latency. Parallelizing these calls with `Promise.all` and caching immutable values significantly improves response times for blockchain-dependent endpoints.
**Action:** Always check if multiple blockchain RPC calls can be parallelized and cache immutable contract properties (decimals, symbol, name) on the first fetch.
