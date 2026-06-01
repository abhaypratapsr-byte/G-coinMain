## 2025-05-14 - User Profile and Transaction Latency Optimization
**Learning:** Sequential processing of database lookups and blockchain RPC calls significantly increases API response time. Mongoose document hydration also adds unnecessary overhead for read-only transaction feeds.
**Action:** Always parallelize independent DB and RPC calls using Promise.all and apply .lean() to read-only queries. Cache immutable blockchain values like 'decimals' at the service level.
