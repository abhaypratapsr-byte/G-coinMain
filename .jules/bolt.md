## 2026-06-03 - Parallelizing I/O and lean() queries
**Learning:** In a Node.js/Mongoose environment, sequential waits for DB and external (Blockchain) I/O are a common bottleneck. Using Promise.all can halve the response time for such endpoints. Additionally, using .lean() for read-only queries avoids the overhead of document hydration.
**Action:** Always check if multiple asynchronous operations are independent and can be parallelized with Promise.all. Use .lean() for all GET routes that only serve data.
