## 2026-07-01 - Optimize Backend RPC and DB Queries
**Learning:** Sequential RPC calls and Mongoose document hydration are significant bottlenecks in transaction-heavy routes. Parallelizing independent RPC calls like `balanceOf` and `decimals` reduces latency by ~50%. Using `.lean()` and `.select()` minimizes payload and CPU overhead.
**Action:** Always parallelize independent async calls and use `.lean()` for read-only database queries.
