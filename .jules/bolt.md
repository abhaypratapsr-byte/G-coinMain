## 2025-05-15 - [Database Optimization]
**Learning:** Mongoose document hydration is a significant overhead for transaction history routes. Using `.lean()` and compound indexes on `{ wallet: 1, createdAt: -1 }` significantly reduces CPU usage and query latency.
**Action:** Always use `.lean()` for read-only transaction routes and ensure compound indexes exist for combined filtering and sorting patterns.
