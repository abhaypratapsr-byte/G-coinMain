## 2025-05-14 - Mongoose Read and Query Optimizations
**Learning:** Adding `.lean()` to Mongoose queries significantly reduces memory overhead by bypassing document hydration, which is crucial for read-only API endpoints returning transaction histories.
**Action:** Always use `.lean()` for read-only operations unless Mongoose document methods (like `.save()`) or virtuals are required.

**Learning:** Database indexes on frequently filtered fields (like `wallet`, `from`, `to`) are essential for maintaining O(log n) lookup times as the dataset grows.
**Action:** Proactively identify query patterns and ensure relevant fields are indexed in the schema.
