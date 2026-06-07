## 2026-06-07 - Optimize user routes with lean queries and parallelization
**Learning:** Mongoose queries in hot paths (like transaction history) can be significantly improved by using `.lean()` to avoid Mongoose document overhead and by parallelizing independent operations with `Promise.all`. Redundant `new Date()` calls in sort callbacks also add unnecessary overhead.
**Action:** Always check if a query needs Mongoose document features; if not, use `.lean()`. Parallelize I/O bound tasks and ensure sort callbacks are as efficient as possible.
