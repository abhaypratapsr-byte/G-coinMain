# Bolt's Performance Journal

## 2025-05-15 - Optimized Transaction History Retrieval
**Learning:** Mongoose hydration (`Document` creation) and redundant `new Date()` allocations in sort functions are significant CPU bottlenecks for history-heavy endpoints. Compound indexes following the ESR (Equality, Sort, Range) rule are essential for O(log N) query performance.
**Action:** Always use `.lean()` and `.select()` for read-only history endpoints. Avoid `new Date()` in sort loops if the field is already a Date object or timestamp. Implement ESR compound indexes for frequently queried/sorted fields.

Measured ~90% reduction in JS-level sorting time (276ms -> 28ms for 1000 iterations of 100 items). Additional massive gains expected from DB-level `.lean()` and indexing.
