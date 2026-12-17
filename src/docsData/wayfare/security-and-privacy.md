# Security and Privacy

Wayfare asks people to share where they travel, and often their live location. Its guiding rule is to collect the least data possible and make the remainder useless to anyone but the rider. There are no passwords, emails, phone numbers, or profiles to leak.

## Account-Free Device Identity

On first launch the browser generates an **ECDSA P-256** key pair using the Web Crypto API. The private key is stored as a non-extractable `CryptoKey` in IndexedDB, so it cannot be read back by scripts, even by the app itself. Only the public key is registered with the server, which returns an anonymous device UUID.

### Signed Requests

Every mutating or personalised request is signed. The server rebuilds a canonical string and verifies the signature against the stored public key:

```text
{METHOD}\n{PATH}\n{X-Timestamp}\n{SHA256_HEX(BODY)}\n{Idempotency-Key}
```

| Header | Purpose |
| :--- | :--- |
| `X-Device-Id` | Looks up the registered public key |
| `X-Timestamp` | Rejected if more than `300 s` from server time, which blocks replayed requests |
| `X-Signature` | Base64url ECDSA signature over the canonical string |
| `Idempotency-Key` | Required on mutations (max 128 chars), making retries safe |

Because the body hash is part of the signed payload, a request cannot be altered in transit without invalidating the signature. Web Crypto emits signatures in 64-byte IEEE P1363 form, so the server normalises them to ASN.1 DER before verification.

If a device loses its local identity, automatic recovery registers a fresh key. Nothing about the person is tied to the old one.

## Abuse Resistance

- **Token-bucket rate limiting** keyed on device ID plus client address, refilling continuously (default `60` requests per minute, minimum capacity `5`). Exceeding it returns a structured `RateLimitExceeded` error.
- **Trust scores** weight each device's contributions in fare aggregation, so spam from throwaway devices has limited influence.
- **Statistical defences** in the fare analyzer (MAD filtering and the zero-MAD ratio guard) neutralise extreme values even before trust is considered.
- **Corridor verification** requires `3` distinct devices before a community-traced route is promoted, so one device cannot redraw the network.
- **Idempotency** prevents duplicate submissions from retries or double taps.

## GPS Privacy Trimming

A recorded ride begins and ends at private places. Before any trace is persisted, the server runs a sanitisation pipeline:

1. **Accuracy filter**: Discards fixes worse than `50 m`.
2. **Teleport filter**: Drops points implying speeds above `36 m/s` (about 130 km/h), which are GPS glitches.
3. **Endpoint trimming**: Cuts the start and end of the trace until the rider is at least `150 m` from the endpoint *and* moving faster than walking pace (`1.5 m/s`). Residential departure and arrival tails are removed.
4. **Public landmark exemption**: If the trace begins or ends within `120 m` of a known public stop, nothing is trimmed there, since a bus park is not private.
5. **Minimum check**: If fewer than two riding points survive, the trace is rejected rather than stored.

Dwell points (stationary for 15 seconds or more) are detected on the cleaned trace and used to infer real stop locations.

Location sharing is never continuous. Recording is opt-in per ride, uses a foreground wake lock, and stops on submit.

## Targeting Without Tracking

Survey targeting stores only coarse **H3 cell identifiers** and commute-zone slugs, never raw coordinates, so the server can ask the right people without a map of where anyone has been. Push subscriptions are cleared automatically when they expire.

## Transport and Browser Hardening

- **Strict CORS** allowlist with credentials disabled and only the headers the client actually sends.
- Security headers on every response: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and a strict `Referrer-Policy`.
- **Correlation IDs** on every request, bound to structured JSON logs for tracing without logging personal data.
- Interactive API docs are disabled when `ENVIRONMENT=production`.
- All SQL goes through parameterised SQLAlchemy queries, and every request body is validated by strict Pydantic v2 models.
- The backend is type checked with `mypy --strict` and linted with Ruff, and the domain layer is covered by property-based tests.
