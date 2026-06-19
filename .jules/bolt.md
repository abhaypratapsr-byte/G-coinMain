## 2026-06-19 - Optimized Transaction History with Backward Compatibility
**Learning:** Performance optimizations should not break existing API contracts. Implementing opt-in pagination allows for future performance scaling without breaking current frontend implementations.
**Action:** Implemented opt-in pagination with `.limit()` and `.skip()`. Retained `.lean()` and `.select()` for all requests to reduce memory overhead and payload size. Restored 'count' field and default "fetch-all" behavior to maintain backward compatibility.
