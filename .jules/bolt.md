# Bolt Performance Journal ⚡

## 2025-01-24 - Transaction History Optimization
**Learning:** The `GET /api/user/transactions/:wallet` endpoint performs full Mongoose document hydration and fetches all fields (including potentially large ones like `bankDetails` in some cases) for three different collections before combining and sorting them in-memory. This is an O(N) operation that becomes increasingly expensive as the number of transactions grows.
**Action:** Use `.lean()` to skip hydration, `.select()` to only fetch required fields, and ensure compound indexes exist on `{ wallet: 1, createdAt: -1 }` to optimize sorting and filtering.
