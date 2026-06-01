## 2026-06-01 - Transaction Sorting Optimization
**Learning:** Mongoose returns `Date` objects for `createdAt` and `updatedAt` fields. Directly subtracting these objects in a sort callback `(a, b) => b.createdAt - a.createdAt` is more efficient than re-instantiating them with `new Date()`.
**Action:** Use direct `Date` object comparison for Mongoose-provided timestamps in future sorting operations.

## 2026-06-01 - RPC Call Minimization
**Learning:** Constant contract values like `decimals` can be cached after the first retrieval to avoid redundant RPC calls, which are relatively slow and can be rate-limited.
**Action:** Implement lazy-loaded caching for immutable contract properties in `BlockchainService`.
