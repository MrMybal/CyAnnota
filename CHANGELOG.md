# Changelog

## [0.4.6] - 2026-11-29
<!-- cyinstaller: severity=recommended -->

### Added
- Autonomous Windows portable ZIPs with per-copy local data and CyInstaller update/rollback support.
- CyInstaller-managed Windows installation and update window, with startup confirmation and rollback support.
- Automatic workspace recovery after a normal desktop close, including image, video and 3D tabs and source media.
- Linux x64 user installer, Debian package and autonomous portable ZIP with a sandbox-preserving local browser fallback.

### Changed
- GitHub-based updates use HTTPS and SHA-256 through CyInstaller, without a publisher signing key.
- Windows and Linux packages share one release manifest and the same application identity.
- Desktop update checks now use the installed CyInstaller engine. Browser update notifications remain separate.
- Managed installations preserve the existing Electron profile and use a separate installation directory for migration.

### Fixed
- Default installation folders use CyAnnota, with custom locations available and existing installations left in place.
- Debian installations recognize the package receipt and retain each user’s XDG profile.
- Reloading the local Linux editor remains responsive while an update check is pending.
- Online setups follow the same update channel as the application.
- Linux launch and updates no longer depend on a root-owned Chromium sandbox helper; user installation is the default.
- Linux can keep media processing local through the installed browser when its policy prevents Electron sandbox startup.
- Save and ordinary exports prepare their default destination before writing the archive.
- Linux update closure saves open tabs and keeps desktop profiles separate for each user.
- An unavailable WebGL renderer displays a helpful message while keeping the editor accessible.
