# Release procedure

Release history is in [GitHub Releases](https://github.com/whitewolf06/legato-ui/releases)
and the preserved [release evidence ledger](../archive/release-history.md). Historical
counts, hashes and deployment statements are not current verification.

Legato UI 1.7.0 was published to npm `latest` on 2026-12-25.
The downloaded archive matched the SHA-512 checked by the release workflow.
Its SHA-256 is `ac6702a4a24037c92a23f2d27b5f6da8a216d5c589aaa069b34973a84455d7a1`.
Rebuild existing stylesheet imports and review any selectors that target the color picker panel.
[Published package](https://www.npmjs.com/package/legato-ui/v/1.7.0) · [Release job](https://github.com/whitewolf06/legato-ui/actions/runs/51703320098/job/159833600989) · [Upgrade guide](../migration-1.7.0.md) · [GitHub Release](https://github.com/whitewolf06/legato-ui/releases/tag/v1.7.0)

Legato UI 1.6.0 was published to npm `latest` on 2026-12-13.
The downloaded archive matched the SHA-512 checked by the release workflow.
Its SHA-256 is `9ea43daf26fde16aefcae6604049a4302972147dfd249d3b1ca7a2309d5a683a`.
No API migration is required. Rebuild the existing stylesheet imports.
[Published package](https://www.npmjs.com/package/legato-ui/v/1.6.0) · [Release job](https://github.com/whitewolf06/legato-ui/actions/runs/49136304773/job/151154325163) · [Upgrade guide](../migration-1.6.0.md) · [GitHub Release](https://github.com/whitewolf06/legato-ui/releases/tag/v1.6.0)

Legato UI 1.4.1 was published to npm `latest` on 2026-12-04.
The downloaded archive matches the registry integrity and has SHA-256
`e7a07a104413392b38501d38a58b58ae5385b41fa997b96fe8de3dc3e597f310`.
[Release job](https://github.com/whitewolf06/legato-ui/actions/runs/47379498394) · [Font upgrade](../migration-1.4.1.md)

Legato UI 1.4.0 was published to npm `latest` on 2026-11-30.
The downloaded `legato-ui-1.4.0.tgz` matched the archive tested in the release job
byte for byte. Its SHA-256 is `4d1010d66ffd9191758c2ef93329635107bafdc08d6cb717ec56276c67bcd908`.
The GitHub Release includes the portable Playground, its verified SHA-256
checksum and both font archives.
[Published package](https://www.npmjs.com/package/legato-ui/v/1.4.0) · [Release job](https://github.com/whitewolf06/legato-ui/actions/runs/46330629263/job/141561987255) · [GitHub Release](https://github.com/whitewolf06/legato-ui/releases/tag/v1.4.0)

Legato UI 1.3.0 was published to npm `latest` on 2026-11-24.
The downloaded `legato-ui-1.3.0.tgz` matched the archive tested in the release job.
Its SHA-256 is `21b8c576f474a2f00124d16b1e7c76dac5e3d58c5da087af775908bfb16278ad`.
[Published package](https://www.npmjs.com/package/legato-ui/v/1.3.0) · [Release job](https://github.com/whitewolf06/legato-ui/actions/runs/45313092781/job/138180013473) · [GitHub Release](https://github.com/whitewolf06/legato-ui/releases/tag/v1.3.0)

Legato UI 1.2.1 was published to npm `latest` on 2026-11-23.
The downloaded tarball matched the archive tested in the release job, with
SHA-256 `702b68c0186d4e1b79b21b4407c6ec8c75a52a7a2ffec77a010d9f88e3ce713b`. [Published package](https://www.npmjs.com/package/legato-ui/v/1.2.1) · [Release job](https://github.com/whitewolf06/legato-ui/actions/runs/45091389536/job/137424168733)

On 2026-11-24 the owner checked the published 1.2.1 and 1.3.0 releases in
their production workflow and accepted both. Manual NVDA and VoiceOver scenarios
A01–A10 remain pending in the [accessibility protocol](manual-accessibility.md).

The first stable release under the Legato name was published to npm `latest`
on 2026-11-21 as [legato-ui@1.2.0](https://www.npmjs.com/package/legato-ui/v/1.2.0).
The downloaded tarball matched the SHA512 recorded by the
[release job](https://github.com/whitewolf06/legato-ui/actions/runs/44837719782/job/136651362624).
npm provides its GitHub Actions provenance. The [GitHub Release](https://github.com/whitewolf06/legato-ui/releases/tag/v1.2.0)
includes the portable Playground, its SHA256 checksum and both font archives.

Stable 1.1.0 was published on 2026-11-14 to npm `latest`.
The [Release workflow](https://github.com/whitewolf06/legato-ui/actions/runs/43599244847)
completed all checks and published the exact checked archive. Registry version,
channel and downloaded archive SHA512 were verified after publication.
The [GitHub Release](https://github.com/whitewolf06/legato-ui/releases/tag/v1.1.0)
includes the versioned Playground and standalone Gavia Sans TTF archive.
Manual screen-reader results remain unverified.

Stable 1.0.0 was published on 2026-10-25. Its
[release record](../archive/release-history.md#release-100) and
[RC record](../archive/release-candidate-1.0.0-rc.1.md) are historical evidence.
For future delivery, use the procedure below, the
[manual accessibility protocol](manual-accessibility.md) and
[unsent communication drafts](release-announcements.md).

## Starter acceptance for 1.2.1

On 2026-11-23 the three [starter projects](../../examples/README.md) were copied
outside the workspace and installed independently from the public npm registry
with pnpm 10.34.5 and Node 24.15.0 on Windows. Each installed
`legato-ui@1.2.1` and Vue 3.5.46 and produced a production build.

| Starter | Chromium acceptance |
| --- | --- |
| Vite | Saved a project name, checked the status text and reset the form. |
| Nuxt | Verified the field hint in the server HTML. After hydration, Clear emptied the edited field. |
| Custom theme | Regenerated and checked the theme CSS, selected the Details tab and toggled notifications. |

## Prepare source

For the 1.2.0 rename follow the [Pages cutover](hosting.md#github-rename-and-the-old-playground-address)
before tagging. New registry releases belong to `legato-ui`. The final
published version of `gavia-ui` is 1.1.0.

npm requires a package to exist before adding a trusted publisher. For the first
release, the owner can stage a reviewed archive with a distinct prerelease
version. Staging a new name creates a public placeholder and reserves the staged
version. Keep `1.2.0` available for the release workflow. Configure the new
package's trusted publisher for `whitewolf06/legato-ui` and `publish.yml`, with
permission to publish directly. This registry setup requires release authorization.
[npm trust prerequisites](https://docs.npmjs.com/cli/v11/commands/npm-trust/#prerequisites)
and [staged version behavior](https://docs.npmjs.com/cli/v11/commands/npm-stage/#description).

After confirming the
name, version and integrity in the registry, update
[`published-package.json`](../../apps/playground/src/project/published-package.json) so install links and live examples use that exact release.

1. Obtain explicit authorization for release preparation and heavy checks.
2. Review changesets (`pnpm changeset:status`) and the root Unreleased section.
3. Apply the approved version plan with `pnpm release:version`. It synchronizes
   root/package versions and prepares the canonical root changelog; it does not
   publish. Complete the generated migration guide and remove TODO placeholders.
4. Review compatibility and required upgrade steps. Root LICENSE/changelog are
   canonical; package LICENSE, changelog and compact README are generated by
   `prepack` during `pnpm run pack`.

For a new prerelease cycle, use `pnpm changeset pre enter rc` on the agreed branch
before preparing versions. Version preparation is for the approved next release;
do not re-enter RC or consume changesets merely to rebuild an existing version.
Alpha/beta/rc.N archives use npm `next`; stable releases use
`latest`. Exit prerelease mode with `pnpm changeset pre exit` and prepare/check
the stable version separately. Do not use `changeset publish`.

The [1.0 RFC](../rfc/0001-public-api-1.0.md) records the specific RC transition,
early stable decision and accepted manual-accessibility limitation. These dated
decisions do not authorize a future release or provide missing manual results.

## Verify and authorize delivery

Run the complete [release checklist](../../AGENTS.md#6-release-checklist--only-on-explicit-request)
and [quality checks](quality.md), including the installed archive, minimum/current
Vue consumers, declaration resolution, browser behavior, Windows screenshots and
Pages subpath smoke where applicable. Inspect screenshot diffs before updates.
Record NVDA/VoiceOver and owner acceptance separately. Do not lower thresholds
or replace compatibility fixtures to clear a gate.

Review source and validation first; commit, push, tag, npm publication and public
announcements each require the applicable separate authorization. A new
`vVERSION` tag starts `.github/workflows/publish.yml` (title **Release**).
It reuses the complete CI workflow, validates the exact archive in a browser
consumer and publishes that checked archive using scoped OIDC. Keep the
`publish.yml` trusted-publisher filename. The historical `v0.7.0` tag is excluded.
Repository/registry publisher settings are owner-managed.

## Read back publication

Verify npm version, channel and archive integrity after publication. A successful
build or tag is not proof that the registry serves the checked package. Update
published-version metadata only after that read-back; retain source-version
labels for prepared work.

The release workflow builds a portable Playground archive with a relative base,
records SHA256/provenance and attaches it to the GitHub Release. It also prepares
a verified TTF font ZIP with font notices. Those attachments do not deploy Pages.
Local preparation uses `pnpm release:preview` and
`node scripts/archive-fonts.mjs --output <explicit-path.zip>` only when authorized.

Record the new stable compatibility snapshot from the verified published archive
as a separate, reviewed follow-up; see [quality maintenance](quality.md#versions-and-public-contract).
Never overwrite an older fixture to make a new release pass.

Pages has its own [same-revision deployment policy](ci.md#pages-provenance).
Confirm the public URL separately. npm notes link to immutable tag documentation;
the packaged changelog links to current main documentation.
