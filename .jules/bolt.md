## 2025-06-06 - Optimized BlockchainService Initialization and Caching
**Learning:** Concurrent calls to `initialize()` in `BlockchainService` could trigger multiple redundant setup processes (provider, wallet, contract instantiation). Additionally, `decimals()` is an expensive RPC call that rarely changes but was being called repeatedly.
**Action:** Implement a singleton promise pattern (`this.initPromise`) in `initialize()` to ensure setup logic runs exactly once even with concurrent requests. Cache the `decimals` value after the first successful fetch to eliminate redundant RPC calls.
