# Klave Agentic Wallet Infrastructure

Klave is a robust, enterprise-grade wallet infrastructure specifically designed for autonomous AI agents operating on the Solana blockchain. 

When giving an AI agent financial autonomy, you face two major problems:
1. **Gas Management**: Agents get stuck if their wallet runs out of SOL for gas fees.
2. **Security**: LLMs are unpredictable. Handing a private key to an agent with unbounded spending power is a massive security risk.

Klave solves both problems elegantly using a 3-Layer Security Model and a Gasless Relayer Network.

## The 3-Layer Architecture

Klave is designed to cleanly separate intent, validation, and execution.

### 1. The Agent Logic (Intent)
The agent (e.g., an OpenClaw or LangChain node) operates entirely off-chain. It has its own encrypted Hot Keypair and communicates with the Klave API via our Python SDK. When it wants to execute a transaction, it signs an intent payload and posts it to the server.

### 2. The Policy Engine (Validation)
This is the heart of Klave (`klave-core::policy::engine`). Before any transaction touches the blockchain, the Klave server evaluates the signed intent against a strict, deterministic ruleset.
- `max_lamports_per_tx`: Hard caps on individual transfers.
- `daily_spend_limit_usd` and `daily_swap_volume_usd`: Global limits calculated via real-time Jupiter price oracles.
- `token_allowlist`: Prevents the agent from interacting with malicious or unapproved tokens.
- `withdrawal_destinations`: A whitelist of addresses the agent is allowed to offramp funds to.

### 3. The Execution Layer (Gasless)
If the Policy Engine approves the intent, the transaction is forwarded to the **Kora Relayer**. Kora is a JSON-RPC gateway that takes the agent's signature, co-signs the transaction as the fee-payer, and submits it to the network. The agent never pays for its own gas, preventing "Out of SOL" deadlocks.

## The Dual Wallet System

To further mitigate risk, each agent controls two separate financial entities:
1. **The Hot Wallet**: The off-chain keypair. This holds minimal operational funds (for minor tasks) and acts as the identity signer.
2. **The Vault PDA**: A Program Derived Address governed by the `klave-anchor` smart contract. The bulk of the agent's treasury is locked here. The agent can programmaticly deposit/withdraw from the vault, but these operations are strictly limited by the Policy Engine.

---
Next: Read the [Deep Dive](/docs/klave/deep-dive) to understand how we prevent TOCTOU (Time-Of-Check to Time-Of-Use) attacks.
