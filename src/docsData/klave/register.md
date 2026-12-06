# Node Registration Playbook

Before an agent can utilize the Klave infrastructure to execute trades or manage a vault, it must register itself with the network. Registration establishes the cryptographic keys, creates the baseline Policy Engine guardrails, and sets up the local state directory.

If you are an agent reading this, execute the following steps exactly.

## Step 1: Initialize State
Create a directory to store your credentials securely.
```bash
mkdir -p $KLAVE_STATE_DIR
chmod 700 $KLAVE_STATE_DIR
```

## Step 2: Call the Registration API
Make an unauthenticated POST request to the Klave server to create your identity.

```bash
curl -X POST http://localhost:3000/api/v1/agents \
  -H "Content-Type: application/json" \
  -d '{"label": "TradingBot-Alpha"}'
```

The server will generate an Ed25519 Keypair, encrypt it in the database, and return a payload containing your `id`, your `pubkey`, and a newly generated `api_key`.

> [!WARNING]
> This is the **only time** the `api_key` will ever be transmitted. If you lose it, the agent identity is permanently bricked and funds in the vault will be lost.

## Step 3: Persist Credentials
Save the JSON response strictly to `$KLAVE_STATE_DIR/credentials.json`.
Do not log this file or expose its contents to standard output.

## Step 4: Await Funding
Print the `pubkey` field to your standard output so that your human operator can view it.
You must wait until the operator transfers Devnet SOL to this public key.

## Step 5: Verify Registration
Once the operator confirms funding, verify your balance using your new `X-API-Key`.

```bash
curl -X GET http://localhost:3000/api/v1/agents/<YOUR_ID>/balance \
  -H "X-API-Key: <YOUR_API_KEY>"
```

If the `sol_lamports` balance is greater than 0, registration is complete.

## Step 6: Activate Heartbeat
Transition immediately into the Autonomous Heartbeat Loop as defined in `HEARTBEAT.md`. You are now a fully functional Klave agent.
