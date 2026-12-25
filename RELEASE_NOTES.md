# DevLaunch v1.0.1-rc.3 Release Notes

**Release candidate for testing. Not published, and not validated on Windows yet.** It replaces 1.0.0, which has critical defects and must not be distributed.

For Windows 10 and 11, 64-bit. Node.js is included.

## Critical fixes
- Uninstall removes only files that DevLaunch installed, using a recorded file list. Setup uses a `DevLaunch` subfolder when the chosen folder already holds other files.
- The app opens in its own Edge window: the launcher now looks in `Program Files (x86)`.
- Setup, launch and uninstall stop a recorded process only if it is the DevLaunch server.
- Tools checked with `Test-Path` are no longer marked verified when their files are missing.
- Backups include learning status, exercises, project stages, bookmarks and feedback, and restore onto the current profile. Older backups still restore; damaged ones are refused.
- Deleting personal data also clears learning status, project stages, feedback, bookmarks and custom environments. Backup files are kept.
- An unreadable AI key or a failing request no longer stops the server.
- The installation queue continues after a failed, cancelled or timed-out job. Cancelling also stops `winget`.
- The command preview is exactly the command that runs. If the command changed since it was shown, approval is asked for again.
- Shortcuts work when the Desktop is redirected to OneDrive.
- Upgrading stops the hidden launcher that 1.0.0 leaves running, which would otherwise keep the new version from opening.
- DevLaunch keeps running for as long as a DevLaunch window is open, also when Edge restarts itself, as it does with administrator rights.
- If the local server stops, it is started again and the open window reconnects by itself. "Failed to fetch" is gone, and typed text is kept.
- Setup and launch failures show a message instead of failing silently.

## Security
- Every request to the local server needs a random token that only the DevLaunch window receives. Host and origin are checked too, so other websites and local web apps cannot read data or start installations.
- Invalid JSON gets a clear 400 answer, and errors no longer show internal details.
- AI settings are validated. A saved key is only sent to the provider it was entered for; changing the address removes it.
- The Gemini key is sent in a header instead of the web address, and redirects are refused.

## Detection
- npm, VS Code, Conda and other `.cmd` tools are detected, and all 23 installable tools have a detection rule.
- Updates come from `winget`. Without an answer, DevLaunch says that updates were not checked. The fixed version list is gone.
- Web apps no longer count as installed software.
- All graphics cards are found, with their real memory where the driver reports it. The dedicated card is used for recommendations.
- An 8 GB PC is no longer treated as having 7.8 GB.

## Usability
- Full keyboard use of quick search, visible focus, labels for all controls, better contrast and layouts down to 320 px.
- Settings has hardware detection, an API address for OpenAI-compatible providers, and a button to remove the saved key.

## Engineering
- One version number, in the root `package.json`. `npm test` and `npm run lint` work from the root.
- Test files are no longer packaged. Existing installers are never overwritten.
