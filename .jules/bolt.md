## 2026-05-30 - [Database Consistency and Performance]
**Learning:** Mongoose indexes on string fields are more effective when combined with `lowercase: true` to ensure data normalization. Discovered that the `Payment` model lacked this while `Redeem` and `Transfer` had it, which could lead to missed index hits or duplicate data if not handled carefully in the application layer.
**Action:** Always verify normalization constraints (`lowercase`, `trim`) when adding indexes to string-based identifiers like wallet addresses.
