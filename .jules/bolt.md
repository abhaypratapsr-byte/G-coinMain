## 2025-05-14 - MongoDB Compound Index for Filter + Sort
**Learning:** For transaction history queries that filter by wallet and sort by date, a compound index following the ESR (Equality, Sort, Range) rule is critical to avoid in-memory sorts and collection scans.
**Action:** Always check for find().sort() patterns and ensure corresponding compound indexes exist. Avoid massive yarn.lock updates by being careful with toolchain consistency.
