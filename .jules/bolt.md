## 2025-06-04 - Singleton Promise Pattern for Async Initialization
**Learning:** In highly concurrent environments (like a Node.js backend), services that require asynchronous setup (e.g., connecting to a blockchain provider or loading contract ABIs) can suffer from race conditions where the initialization logic runs multiple times if not properly guarded. A simple `if (this.initialized) return;` is insufficient because multiple requests can pass this check before the first one sets `this.initialized = true`.

**Action:** Implement a "Singleton Promise" pattern. Store the initialization promise in `this.initPromise`. Subsequent calls should return this existing promise. Also, ensure the promise is cleared on failure to allow for retry attempts.

## 2025-06-04 - Caching Smart Contract Constants
**Learning:** Smart contract values that are guaranteed to be constant (like `decimals()`) should be cached locally after the first fetch. Redundant RPC calls to fetch these values for every transaction or balance check add unnecessary latency and cost, especially when interacting with external blockchain nodes.

**Action:** Cache constant contract values in the service instance after the first successful retrieval.
