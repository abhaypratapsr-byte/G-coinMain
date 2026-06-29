## 2025-01-24 - [Mongoose Optimization]
**Learning:** Using `.lean()` and `.select()` in high-traffic read routes significantly reduces memory pressure and CPU usage by avoiding Mongoose Document hydration. For transaction history endpoints, this is critical as the number of items grows.
**Action:** Always apply `.lean()` and targeted `.select()` to GET routes that return lists of data or read-only profile information.
