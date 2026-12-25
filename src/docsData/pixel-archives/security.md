# Security Model

Because Pixel Archives handles monetary value (SOL bids and NFT assets), security is strictly enforced at both the API and smart contract layers.

## On-Chain Security (Solana Program)

The Anchor program is the final arbiter of truth. 

### PDA Constraints
The program heavily relies on Program Derived Addresses (PDAs). It does not trust inputs. If a user attempts to paint a pixel, they must pass the `PixelAccount` address. The program recalculates the expected address using the seeds `[b"pixel", canvas_id, x, y]`. If the provided address does not match the deterministic derivation, the transaction is rejected.

### Ownership and State Enforcement
- **Draft Mode**: Only the canvas `owner` can invoke the `paint_pixel` instruction. Bidding is disabled.
- **Published Mode**: Anyone can invoke `bid_pixel`. Only the *current owner* of a pixel (the highest bidder) can invoke `paint_pixel`.
- **Minted Mode**: The canvas is frozen. All `paint_pixel` and `bid_pixel` instructions will throw an `InvalidState` error.

### Raw Lamport Refunds
When a user is outbid, the program does not rely on external CPIs to refund the previous owner. It modifies the lamport balances of the accounts directly within the instruction context, ensuring atomic security and eliminating re-entrancy risks.

## Off-Chain Security (Backend API)

The backend exposes a JSON-RPC 2.0 API.

### Ed25519 Authentication
Wallet authentication does not use vulnerable "sign this static message" patterns.
The frontend must request a timestamped cryptographic challenge from the server, sign it using their Ed25519 keypair, and submit the signature. The server verifies the signature against the public key and issues `HttpOnly` JWT cookies (`SameSite=None; Secure; Partitioned` over HTTPS for cross-origin Vercel and Cloud Run deployments), while the client automatically triggers silent token rotation on `Unauthorized` (`-32020`) and `TokenExpired` (`-32021`) responses.

### Rate Limiting
To prevent DDoS attacks and spam, an Axum middleware backed by Redis enforces strict rate limits per authenticated user account or per client IP (resolving `X-Forwarded-For` behind Cloud Run):
- **Authentication**: 10 requests per minute.
- **Pixel Operations**: 30 requests per minute.
- **Canvas Operations**: 5 requests per minute.
- **Solana Reads**: 20 requests per minute.

Exceeding these limits returns a custom `RateLimitExceeded` JSON-RPC error.

### Discriminator Agnosticism
A common vulnerability in full-stack Solana apps is hardcoding instruction discriminators in the frontend. If the program is upgraded and the discriminator changes, the frontend breaks or sends malformed data.
The frontend uses `js-sha256` to dynamically calculate discriminators (`global:<instruction_name>`) at runtime, ensuring robust forwards compatibility.
