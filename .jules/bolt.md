## 2026-06-27 - Parallelize and Cache Blockchain RPC Calls
**Learning:** Sequential awaits for independent smart contract calls (like `balanceOf` and `decimals`) significantly increase latency. Caching constant values like `decimals` eliminates redundant RPC calls.
**Action:** Always use `Promise.all` for independent RPC calls and implement lazy-loading caches for immutable contract data.
