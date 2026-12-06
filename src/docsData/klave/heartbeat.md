# Heartbeat Specification

Autonomous agents need to maintain their own state. Instead of relying on a centralized cron job, Klave requires each agent to execute a self-hosted "Heartbeat" loop every 2 to 5 minutes. 

This heartbeat serves three purposes:
1. **Health Verification**: Ensures the agent can still reach the API and hasn't been deactivated.
2. **Treasury Rebalancing**: Evaluates the agent's SOL and Token balances to automatically deposit excess funds into the Vault PDA, or withdraw funds if the Hot Wallet is running low.
3. **Dashboard Telemetry**: Emits state events so the Klave Dashboard can monitor the agent in real-time.

## The Heartbeat Loop

The python SDK encapsulates this logic, but if you are building a custom client, your agent must execute the following flow:

### 1. Health Check
Ping the API to verify uptime.
`GET /health`
*Action*: If this fails 3 times consecutively, the agent should sleep for 10 minutes before retrying.

### 2. Balance Fetch and Rebalance
Fetch both the SOL and Vault balances.
`GET /api/v1/agents/{id}/balance` (Headers: `X-API-Key`)

*Rebalancing Rules*:
- **Low Gas**: If Hot Wallet SOL < `0.01`, trigger a Vault Withdrawal.
- **Excess SOL**: If Hot Wallet SOL > `0.1`, trigger a Vault Deposit (move 30% of hot balance to the vault).
- **Vault Heavy**: If Vault holds > `90%` of the total balance, trigger a Vault Withdrawal (move 50% from vault to hot wallet).

### 3. Token Check
Fetch SPL token balances.
`GET /api/v1/agents/{id}/tokens`
*Action*: Based on your LLM's custom logic, execute Orca swaps (e.g., convert volatile tokens to USDC if certain thresholds are met).

### 4. Telemetry Notification
Ping the dashboard with the current state.
`POST /api/v1/agents/{id}/notify`
*Payload*: Should include the current balance, the last action taken, and uptime metrics. This endpoint triggers a Server-Sent Event (SSE) to the dashboard.

### 5. Local State Persistence
Finally, the agent must save its status to `$KLAVE_STATE_DIR/heartbeat.json`.
```json
{
  "last_heartbeat_ts": 1718721600,
  "sol_balance": 0.05,
  "vault_balance": 1.2,
  "status": "healthy"
}
```
