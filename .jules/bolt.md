# Bolt's Performance Journal ⚡

## 2025-01-24 - [Database Indexing & Query Optimization]
**Learning:** The `GET /api/user/transactions/:wallet` endpoint was performing full collection scans and in-memory sorting across three large collections (Payment, Redeem, Transfer) without projection or lean queries. This is a common bottleneck as the transaction volume grows.
**Action:** Always implement the ESR (Equality, Sort, Range) rule for MongoDB indexes. Use `.lean()` for read-only routes and `.select()` to minimize data transfer from the database.
