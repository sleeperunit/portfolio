# Envcipher Developer Guide

Envcipher is a zero-configuration, secure-by-default environment variable encryption tool built in Rust. It eliminates the need to share `.env` files over insecure channels (like Slack or email) by encrypting them in place and managing the decryption keys natively via your operating system's secure credential store.

## Why Envcipher?

Traditional environment variable management forces a dangerous choice: commit plaintext secrets to version control, or rely on manual, out-of-band sharing mechanisms that inevitably lead to stale or lost configurations. 

Envcipher solves this by encrypting the `.env` file directly using military-grade AES-256-GCM. The encrypted file can be safely committed to version control. When a teammate clones the repository, they simply import a master key to unlock the environment instantly.

## Core Features

- **In-Place Encryption**: Lock and unlock `.env` files exactly where they live. No need for secondary `.env.encrypted` files.
- **OS Keychain Integration**: Secret keys are never stored on disk in plaintext. They are automatically managed via Apple Keychain, Linux Secret Service, or Windows Credential Manager.
- **Seamless Editing**: The `envcipher edit` command transparently decrypts the file into a secure memory/temp buffer, opens your default `$EDITOR`, and re-encrypts immediately upon save.
- **Zero-Friction Execution**: Run your applications directly via `envcipher run -- npm start`. Envcipher injects the decrypted secrets into the spawned process's memory without ever writing plaintext to disk.
- **Python Integration**: First-class support for loading Envcipher configurations directly into Python's `os.environ` via PyO3 bindings.

## Project Structure

- **`src/cli/`**: Contains the command definitions and argument parsers using `clap`. Handlers for `init`, `lock`, `unlock`, `edit`, `run`, etc.
- **`src/crypto/`**: Implements the AES-256-GCM logic (`aead.rs`) and memory-safe secret key wrappers (`secret.rs` using `zeroize`).
- **`src/env/parser.rs`**: Handles directory traversal to find the `.env` file, parses key-value formats, and verifies file encryption states.
- **`src/keystore/mod.rs`**: Interfaces with the native `keyring` crate to persist and retrieve AES keys based on the project's directory hash.

---
Next: See [Usage and CLI](/docs/envcipher/usage) to learn how to lock your first repository.
