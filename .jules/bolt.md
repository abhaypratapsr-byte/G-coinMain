## 2026-05-27 - Optimized Blockchain Initialization and User Transactions
**Learning:** Concurrent requests can trigger multiple blockchain initializations and redundant RPC calls for constants like decimals. Mongoose hydration adds significant overhead for read-only routes.
**Action:** Use a promise-based singleton for async initialization and cache static contract values. Always use `.lean()` for high-traffic read routes and pre-calculate sort keys to avoid redundant `Date` object creation in sort loops.
