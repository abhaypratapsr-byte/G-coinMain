## 2025-05-15 - Caching Immutable Contract Data
**Learning:** In blockchain-integrated applications, calling immutable contract properties (like `decimals`, `name`, `symbol`) on every request introduces unnecessary network latency and increases RPC usage. Caching these at the service level provides a significant performance boost with minimal complexity.
**Action:** Always identify and cache immutable smart contract data during service initialization or on first fetch to optimize backend response times.
