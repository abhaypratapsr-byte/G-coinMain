## 2025-05-26 - Optimized User Transaction and Profile Endpoints
**Learning:** In routes like `GET /api/user/transactions/:wallet`, Mongoose document hydration and redundant `Date` object creation in sorting logic can significantly slow down response times, especially for wallets with many transactions. Using `.lean()` and optimized sorting improves efficiency.
**Action:** Always check for opportunities to use `.lean()` on read-only queries and avoid `new Date()` in sorting callbacks for already existing date fields.
