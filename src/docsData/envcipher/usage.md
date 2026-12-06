# Usage and CLI Reference

Envcipher is designed to be completely invisible once configured.

## Installation

```bash
cargo install envcipher
```

## Basic Workflow

### 1. Initialize a Project
Navigate to your project directory (which should already contain a plaintext `.env` file).

```bash
envcipher init
```
*What happens:* Envcipher generates a secure 32-byte AES key, stores it in your OS Keychain, and creates an `.envcipher.json` metadata file (which you should commit to version control).

### 2. Lock the Environment
```bash
envcipher lock
```
*What happens:* Your plaintext `.env` file is replaced with a single Base64 encoded string. It is now safe to commit `git add .env`.

### 3. Edit Secrets Safely
Do not manually decrypt and re-encrypt files just to change a database password. Use the edit command:
```bash
envcipher edit
```
*What happens:* Envcipher reads your `$EDITOR` or `$VISUAL` environment variable (falling back to `nano` or `vi`). It decrypts the file into a strict `0600` permission temporary file. When you close the editor, the file is re-encrypted in place and the temporary file is securely zeroed from disk.

### 4. Run your Application
Instead of unlocking the `.env` file to run your app, inject the secrets directly into the process memory:
```bash
envcipher run -- npm start
# or
envcipher run -- cargo run
```
*What happens:* Envcipher decrypts the file in memory, binds the variables to the child process environment, and proxies the exit code. No plaintext is ever written to disk.

## Team Sharing Workflow

When another developer clones the repository, they will have the encrypted `.env` file and the `.envcipher.json` metadata file, but they will lack the decryption key.

**On your machine:**
```bash
envcipher export-key
```
*Output:* `A secure Base64 string`. Share this string securely with your teammate (e.g., via 1Password or Signal).

**On your teammate's machine:**
```bash
envcipher import-key <BASE64_STRING>
```
*What happens:* Envcipher decodes the key, validates its 32-byte length, and stores it in their native OS Keychain. They can now run `envcipher unlock` or `envcipher run`.

## CLI Command Summary

| Command | Description |
|---------|-------------|
| `init` | Initializes the project, generates a key. |
| `lock` | Encrypts the local `.env` file. |
| `unlock` | Decrypts the `.env` file to plaintext. |
| `status` | Shows current encryption state and key presence. |
| `edit` | Securely edit the `.env` file in `$EDITOR`. |
| `run` | Execute a command with injected secrets. |
| `export-key` | Exports the project's AES key as Base64. |
| `import-key` | Imports a shared AES key. |
