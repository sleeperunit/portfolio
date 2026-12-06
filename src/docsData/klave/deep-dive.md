# Deep Dive: Security and Database

Klave is designed to handle highly concurrent requests from autonomous agents while maintaining strict financial integrity. This deep dive covers our technical decisions regarding state management and attack prevention.

## Database Architecture
Klave uses SQLite natively backed by `sqlx`. While PostgreSQL is a common choice for web backends, SQLite running in `mode=rwc` (Read-Write-Create) alongside the Axum server provides zero-latency reads for Policy Engine evaluations. Because the server and the database share the same memory space, we eliminate network overhead during the critical path of transaction validation.

Key tables include:
- `agents`: Stores the encrypted Keypair, pubkey, API keys, and status.
- `agent_policies`: Stores the guardrail configurations (max spend, swap limits, token allowlists).
- `audit_logs`: An append-only ledger tracking every instruction, its evaluation status, the resulting tx signature, and policy violations.

## TOCTOU Attack Prevention

Time-Of-Check to Time-Of-Use (TOCTOU) is a critical vulnerability in systems enforcing volume limits (like our `daily_spend_limit_usd`).

Imagine an agent tries to execute 5 concurrent `$500` swaps while its daily limit is `$1000`. 
If all 5 requests check the database simultaneously, they might all see `$0` spent today, and all 5 would be approved, allowing the agent to spend `$2500` and bypass the guardrail.

### The Mutex Solution
To prevent this, the `klave-core` policy engine implements strict application-level Mutex locking per `agent_id`. 

When a transaction hits `POST /api/v1/agents/{id}/transactions`:
1. The server acquires an async `Mutex` keyed to the specific `agent_id`.
2. **Time-Of-Check**: It queries the database for the current daily spent volume.
3. It evaluates the transaction value against the limit.
4. **Time-Of-Use**: If approved, it synchronously executes the transaction via the Solana RPC/Kora.
5. It updates the database with the new daily spent volume.
6. The `Mutex` is released.

This serializes requests at the agent level. While it technically reduces throughput for a single agent, it is a necessary tradeoff for absolute financial security. Throughput across *different* agents is completely unaffected.

## Cryptography and Key Management

When an agent registers, `klave-core` generates a standard Ed25519 Keypair. 
However, the private key is not stored in plaintext in the SQLite database.

It is encrypted using `aes-gcm` (AES-256) utilizing the `KLAVE_ENCRYPTION_KEY` environment variable provided to the server. If the SQLite database is exfiltrated, the hot wallets remain secure.

API Keys are similarly hashed using `sha2` before storage, meaning the server only holds the hash, not the raw `X-API-Key` used by the agent to authenticate.
