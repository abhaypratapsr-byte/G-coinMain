## 2025-05-15 - [RPC and Mongoose Optimization]
**Learning:** Redundant RPC calls for static contract data (like decimals) and full Mongoose document hydration for read-only transaction lists were causing unnecessary latency and memory pressure. Caching decimals and using `.lean()` significantly improves response times.
**Action:** Always cache static contract properties after the first RPC call and use `.lean()` for all read-only Mongoose queries in list endpoints.
>>>>>>> REPLACE
