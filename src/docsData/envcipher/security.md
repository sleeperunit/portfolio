# Security Architecture

Envcipher was built with a defense-in-depth approach to secrets management. This page details the exact cryptography and memory management techniques used to secure your environment variables.

## Cryptography

Envcipher uses the standard `aes-gcm` crate to perform Authenticated Encryption with Associated Data (AEAD).

- **Algorithm**: `AES-256-GCM`.
- **Key Length**: 32 bytes (256 bits).
- **Nonce Generation**: 12-byte (96 bits) nonces are generated per-encryption using a cryptographically secure pseudo-random number generator (`rand::rng().fill_bytes()`).

### Ciphertext Format
When a file is locked, the resulting ciphertext and nonce are encoded to Base64 and written as a single line:
```text
ENVCIPHER:v1:<base64-nonce>:<base64-ciphertext>
```
The `v1` tag ensures future backwards compatibility if the cipher suite is upgraded.

## OS Keystore Integration

Encryption is useless if the key is stored next to the lock. Envcipher offloads key storage to the operating system's native secure enclave via the `keyring` crate:
- **macOS**: Keychain Access
- **Linux**: Secret Service API (e.g., GNOME Keyring, KWallet)
- **Windows**: Windows Credential Manager

### Key Derivation
Keys are tied specifically to the absolute path of the project directory. 
Envcipher takes the absolute path (e.g., `/Users/dev/my-project`), hashes it using `SHA-256`, and takes the first 8 bytes (16 hexadecimal characters). This hex string becomes the `key_id` used to query the OS Keystore. 

## Memory Safety

Handling sensitive cryptographic material requires strict memory management to prevent secrets from lingering in RAM where they could be dumped or swapped to disk.

Envcipher uses the `zeroize` crate.
- `SecretKey` is wrapped in a struct deriving `Zeroize` and `ZeroizeOnDrop`.
- As soon as an AES key goes out of scope (e.g., after the `lock` or `load` function completes), its 32 bytes of memory are explicitly overwritten with zeroes.

## Safe Editing (`envcipher edit`)
When you run `envcipher edit`:
1. The plaintext is decrypted into a `NamedTempFile` provided by the `tempfile` crate.
2. The file is created with strict `0600` permissions (read/write only by the owner).
3. The editor process is spawned and awaited.
4. Upon exit, the temporary file is deleted securely on `Drop`. Even if the program panics, the OS cleans up the temporary file handle.
