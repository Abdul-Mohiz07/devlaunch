# Proposal: a public DevLaunch-Releases repository

Status: proposal. Nothing has been created or published.

## Purpose

Publish installers without publishing source code. The website already reads releases from a public GitHub repository, so it needs no code change, only its release repository setting. That change is yours to make.

## Contents

```
DevLaunch-Releases/
  README.md         What DevLaunch is, supported Windows versions, how to verify a download
  CHANGELOG.md      User-facing changes for each version
  SECURITY.md       How to report a security problem
```

Installers are attached to GitHub Releases, not stored in the repository. Each release has:

| File | Example |
| --- | --- |
| Installer | `DevLaunch-Setup-1.0.1.exe` |
| Checksum | `DevLaunch-Setup-1.0.1.exe.sha256` |
| Release notes | The release description |

It never contains source code, source maps, databases, keys, test files or build scripts.

## Versions

- Test builds are tagged `v1.0.1-rc.1` and marked **Pre-release**. The website does not show those as stable.
- A stable version is tagged `v1.0.1`, only after `docs/WINDOWS_VALIDATION.md` is fully PASSED for that exact file.
- A published file is never replaced. A fix gets a new version number.
- 1.0.0 is not published, because of the defects described in the changelog.

## Steps for each release

1. Set the version in the root `package.json`, then run `npm run version:sync`.
2. Run `npm run lint`, `npm test` and `npm run dist:win` on Windows.
3. Run `npm run test:windows` and keep its report.
4. Compare the checksum in that report with the `.sha256` file.
5. Create a draft release, attach both files, and paste the notes.
6. You review and publish the draft.

Users verify a download with:

```powershell
Get-FileHash .\DevLaunch-Setup-1.0.1.exe -Algorithm SHA256
```

## Decisions for you

- The repository's name and owner. Suggested: `Abdul-Mohiz07/DevLaunch-Releases`.
- A contact address for security reports.
- Whether to buy a code signing certificate. Without one, Windows warns every user that the publisher is unknown.
- License terms for the installer.
