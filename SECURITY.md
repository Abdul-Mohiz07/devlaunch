# Security Policy

## Core Security Guarantees
1. **No Arbitrary AI Shell Execution**: The AI assistant cannot execute shell commands. All installations and diagnostic repairs use pre-reviewed, deterministic recipes stored on the server.
2. **Explicit User Approval**: Every queued installation enters `awaiting_approval` with a full command preview before execution.
3. **Encrypted API Key Storage**: LLM API keys are encrypted at rest with AES-256-GCM (`apps/server/src/services/cryptoService.ts`) using a local key file (`.devlaunch.key`) and are never returned to the frontend.
4. **Input Validation**: URLs are restricted to `http:` / `https:`, enums and numeric bounds are validated server-side, and backup restore filenames are sanitized against path traversal.
5. **Least Privilege**: The Windows NSIS/IExpress installer defaults to per-user installation (`%LOCALAPPDATA%\Programs\DevLaunch`), and Winget recipes avoid elevated admin prompts unless required by the underlying installer.

## Distribution Integrity & Authenticode Code Signing
- **Current Status**: `DevLaunch-Setup-0.5.0.exe` is **unsigned** (no Authenticode digital signature). Windows SmartScreen may display an "Unknown publisher" prompt until signed.
- **Checksum Verification**: Every release generates a `DevLaunch-Setup-0.5.0.exe.sha256` file (`Get-FileHash DevLaunch-Setup-0.5.0.exe -Algorithm SHA256`) so beta testers can verify download integrity.
- **Code Signing Requirements & Cost**: Production public distribution requires an OV or EV Authenticode certificate (typically \$200–\$500/year from DigiCert, Sectigo, or GlobalSign, or Azure Trusted Signing) and signing via `signtool.exe`.
