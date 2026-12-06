# OpenClaw Integration Guide

Integrating Klave into an existing OpenClaw AI agent is straightforward. Klave exposes its entire REST API schema via the `SKILLS.md` file, which OpenClaw can natively ingest as a "Tool".

## Integration Steps

### Step 1: Copy Schema Files
Copy the instructional markdown files from the Klave repository into your OpenClaw agent's state directory.
```bash
cp klave/docs/SKILLS.md $OPENCLAW_STATE_DIR/klave/skill.md
cp klave/docs/REGISTER.md $OPENCLAW_STATE_DIR/klave/register.md
cp klave/docs/HEARTBEAT.md $OPENCLAW_STATE_DIR/klave/heartbeat.md
```

### Step 2: Update OpenClaw System Prompt
Instruct OpenClaw to read the new skill schema and execute the registration playbook.

Add the following to your OpenClaw system prompt:
> "You now have access to the Klave Wallet Infrastructure. Read your skills at `klave/skill.md`. Before executing any financial operations, you MUST read and execute the exact steps outlined in `klave/register.md`. Once registered, output your public key so the operator can fund you."

### Step 3: Fund the Agent
Monitor your OpenClaw output logs. Once the agent emits its new Solana Public Key, use your operator wallet to send it devnet SOL.

### Step 4: Inject the Heartbeat
To keep the agent alive and rebalancing its portfolio, append the `heartbeat.md` logic to OpenClaw's core execution loop.
> "Append the logic found in `klave/heartbeat.md` to your active background loop. Execute this loop every 5 minutes."

---

## Python SDK / LangChain Wrapper

If you are not using OpenClaw, but instead building a custom LangChain agent, you can use the Klave Python SDK's pre-built tools.

```python
from klave.client import KlaveClient
from klave.tools import build_agent_tools
from langchain.agents import initialize_agent

client = KlaveClient(agent_id="...", api_key="...")

# This automatically exposes /balance, /tokens, /orca/swap, etc as LangChain tools
tools = build_agent_tools(client)

agent = initialize_agent(tools, llm, agent="zero-shot-react-description")
agent.run("Check my token balances and swap 0.1 SOL for USDC")
```
