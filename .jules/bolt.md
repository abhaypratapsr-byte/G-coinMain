## 2026-07-01 - RPC and DB Query Optimization
**Learning:** Parallelizing RPC calls and caching constant values like decimals reduces latency. Using .lean() and .select() in Mongoose significantly reduces hydration overhead and payload size.
**Action:** Always check for constant contract values that can be cached and parallelize independent async calls.

## 2026-07-01 - yarn.lock Bloat
**Learning:** Running 'yarn install' in the sandbox can lead to massive yarn.lock updates if the initial lockfile is incomplete.
**Action:** Revert unrelated yarn.lock changes before submission to avoid accidental dependency updates.
