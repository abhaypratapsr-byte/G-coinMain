## 2026-06-05 - Parallelized Profile Data Fetching
**Learning:** Sequential I/O operations (DB find + Blockchain balance) in the user profile route were causing unnecessary latency. Mongoose documents also add overhead when only plain data is needed.
**Action:** Use `Promise.all` to parallelize independent I/O calls and `.lean()` for read-only Mongoose queries to reduce response time and memory usage.
