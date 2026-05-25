## 2025-05-15 - [Blockchain & Mongoose Optimization]
**Learning:** Initializing blockchain services concurrently can lead to race conditions and redundant network connections. Mongoose document hydration is expensive for read-only routes. Direct numeric comparison for dates is significantly faster than repeated `Date` object creation in sort loops.
**Action:** Use a promise-based singleton pattern for initialization. Use `.lean()` for read-only Mongoose queries. Cache constant contract values like `decimals`. Use `.getTime()` for sorting dates.
