# Auction Mechanics: AOT vs JIT

Every simulated slot tracks discrete blockspace up to 48M Compute Units (48,000,000 CU) across a rolling window of 100 slots (`Available`, `JitAuction`, `AotAuction`, `Reserved`, `Filled`, `Expired`).

## Just-in-Time (JIT) Auctions

JIT auctions model first-price sealed-bid execution for urgent transactions targeting immediate inclusion:

- Participants submit bids for the next available slot without observing competing bids.
- Each slot resolves deterministically via `should_resolve()` as the slot becomes current or expires.
- The highest bidder wins deterministic slot inclusion and pays their bid amount.

## Ahead-of-Time (AOT) Auctions

AOT auctions model English-style open price discovery for future slot reservations (`35+` slots ahead of the current slot):

- Bidders place competing bids against a known future `slot_number` during an open auction window (`AOT_DURATION_SEC`, default `35`).
- Losing AOT bidders receive automatic SOL refunds grouped per player session via `TransactionService`.
- Reserved slots remain guaranteed for scheduled institutional or arbitrage payloads when execution reaches that slot.

## Economic Rules

- New sessions initialize with a `100,000 SOL` simulated test balance.
- Bid amounts are deducted immediately upon submission.
- Winning bidders finalize payment on slot win; losing AOT participants have their balances restored automatically.

Next: Review [API and Setup](/docs/raiku-simulator/api-and-setup) to run the backend, frontend, and REST endpoints locally.
