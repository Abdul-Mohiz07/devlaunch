# Security Policy

## Core Security Guarantees
1. **No Arbitrary AI Shell Execution**: The AI assistant cannot execute shell commands. All installations and diagnostic repairs use pre-reviewed, deterministic recipes stored on the server.
2. **Explicit User Approval**: Every queued installation enters `awaiting_approval` with a full command preview before execution.
3. **Local Requests Are Authorized**: Every start creates a random session token that only the DevLaunch window receives. The server checks it, the host name and the origin on every request, so other websites and local web apps are refused. CORS is not relied on.
4. **Encrypted API Key Storage**: LLM API keys are encrypted at rest with AES-256-GCM (`apps/server/src/services/cryptoService.ts`) using a local key file (`.devlaunch.key`) and are never returned to the frontend. The key file is stored next to the database, so this protects a copied database, not a copied folder. A saved key is only sent to the provider address it was entered for.
5. **Input Validation**: URLs are restricted to `http:` / `https:`, enums and numeric bounds are validated server-side, and backup restore filenames are sanitized against path traversal.
6. **Least Privilege**: The Windows IExpress installer defaults to per-user installation (`%LOCALAPPDATA%\Programs\DevLaunch`), and Winget recipes avoid elevated admin prompts unless required by the underlying installer.

## Distribution Integrity & Authenticode Code Signing
- **Current Status**: `DevLaunch-Setup-<version>.exe` is **unsigned** (no Authenticode digital signature). Windows SmartScreen may display an "Unknown publisher" prompt until signed.
- **Checksum Verification**: Every release generates a `DevLaunch-Setup-<version>.exe.sha256` file (`Get-FileHash DevLaunch-Setup-<version>.exe -Algorithm SHA256`) so beta testers can verify download integrity.
- **Code Signing Requirements & Cost**: Production public distribution requires an OV or EV Authenticode certificate (typically \$200–\$500/year from DigiCert, Sectigo, or GlobalSign, or Azure Trusted Signing) and signing via `signtool.exe`.
