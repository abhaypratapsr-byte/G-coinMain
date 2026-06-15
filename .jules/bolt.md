## 2026-06-14 - Added Pagination to User Transactions
**Learning:** Fetching all transaction records (Payment, Redeem, Transfer) without limits can lead to significant performance degradation and memory pressure as user activity grows.
**Action:** Implemented database-level pagination using `limit` and `skip` in `GET /api/user/transactions/:wallet`. Set a default safe limit of 1000 per type to prevent runaway data fetch while preserving UI functionality until full pagination is added.
**Impact:**
- Prevents extreme tail cases where a user might have tens of thousands of transactions.
- Reduced DB load and memory usage by limiting concurrent queries.
- Faster response times for users with large histories.
