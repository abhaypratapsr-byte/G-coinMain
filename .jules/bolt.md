## 2025-05-15 - [Backend Performance] Mongoose .lean() and Blockchain Caching
**Learning:** Using `.lean()` on Mongoose queries is a high-impact, low-effort optimization that significantly reduces memory overhead and improves response times for read-heavy API endpoints by skipping document hydration. Additionally, caching immutable smart contract data like `decimals` prevents redundant, expensive RPC calls.
**Action:** Always check for read-only Mongoose queries that can use `.lean()` and identify immutable blockchain data that can be cached at the service level.
