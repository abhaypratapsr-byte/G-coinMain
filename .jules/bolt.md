## 2026-07-04 - [Backend] Transaction History ESR Optimization
**Learning:** Combining results from multiple collections (Payments, Redeems, Transfers) and sorting them in-memory is a major bottleneck. Mongoose document instantiation for large lists adds significant CPU and memory overhead.
**Action:** Use `.lean()` and `.select()` for all read-only transaction queries. Apply ESR (Equality, Sort, Range) rule by adding compound indexes on `{ wallet: 1, createdAt: -1 }` to eliminate in-memory sorts and reduce query complexity from O(N) to O(log N + K).
