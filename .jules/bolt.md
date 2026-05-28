## 2026-05-28 - Database Indexing for Transactional Data
**Learning:** In applications with high transaction volume, frequently queried fields like wallet addresses, sender, and receiver IDs must be indexed at the schema level to prevent full collection scans. This is especially critical for endpoints like `GET /api/user/transactions/:wallet` which combine data from multiple collections.
**Action:** Always check Mongoose schemas for missing indexes on fields used in `.find()`, `.findOne()`, and `$or` queries.
