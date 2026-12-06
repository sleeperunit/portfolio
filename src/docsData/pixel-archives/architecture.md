# System Architecture

Pixel Archives requires real-time responsiveness (milliseconds) for painting, combined with the deterministic finality of a blockchain (seconds). This architecture bridges that gap.

## On-Chain Data Structures

The Anchor program manages state via Program Derived Addresses (PDAs):

### `canvas_metadata`
Seeded by `[b"canvas", id.as_ref()]`.
- **`owner`**: The Pubkey of the wallet that initialized the canvas.
- **`state`**: 0 = Draft, 1 = Published, 2 = Minted.
- **`width/height`**: Canvas bounds (max 32x32).
- **`total_escrow`**: The total amount of Lamports held within this PDA, accumulated from pixel bids.
- **`pixel_colors`**: A 768-byte array holding the visual state.

### `pixel_account`
Seeded by `[b"pixel", id.as_ref(), &[x], &[y]]`.
- **`owner`**: The Pubkey of the current highest bidder.
- **`price`**: The current bid price in Lamports.
- **`color`**: The 6-bit color index.

## The Bidding Flow

To prevent network congestion from degrading the UX, bidding is a hybrid process.

1. **Intent (Off-Chain)**: The frontend sends a `pixel.place` JSON-RPC request to the backend. The backend locks the pixel in Redis and returns the `previous_owner_wallet`.
2. **Bundle (On-Chain)**: The frontend builds a single Solana transaction containing two instructions:
   - `bid_pixel`: Transfers funds from the user to the `CanvasMetadata` PDA. The program reads the `PixelAccount` and *refunds* the previous owner via raw lamport manipulation.
   - `paint_pixel`: Updates the `color` index.
3. **Execution**: The user signs the transaction locally via their wallet extension and submits it to the network.
4. **Finality**: The frontend sends a `pixel.confirm` request to the backend. The backend verifies the transaction signature, updates the PostgreSQL database (`pixels` table), and broadcasts a `Pixel` WebSocket event to all connected clients.

## The Minting Flow

When a canvas owner decides the artwork is complete, they trigger the minting sequence.

1. **Announcement**: The owner calls `nft.announceMint` on the backend. The backend broadcasts a `MintCountdown` WebSocket event, freezing the UI for all users.
2. **Preparation**: The backend internal API invokes `nft.prepareMetadata`. It reads the 768-byte `pixel_colors` array, generates a PNG image dynamically, and prepares the Metaplex metadata URI.
3. **Execution**: The owner signs a transaction calling the program's `mint` instruction.
   - The program invokes the `mpl-token-metadata` CPI to mint the SPL Token.
   - The program calculates the `total_escrow` and transfers the Lamports out of the `CanvasMetadata` PDA and into the owner's wallet.
   - The canvas state transitions to `Minted`.

## Backend Database Schema

The backend acts as a fast-read index for the blockchain.
- **`users`**: Maps wallet addresses to usernames.
- **`canvases`**: Stores the `canvas_pda`, `mint_address`, and current `state`.
- **`pixels`**: A composite primary key (`canvas_id`, `x`, `y`) table tracking `color`, `owner_id`, and `price_lamports`. Enforces SQL Check constraints (`x < 32`, `y < 32`, `color < 64`).
