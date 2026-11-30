# Published Legato UI 1.4.0 compatibility snapshot

Captured from `legato-ui@1.4.0`, published on 2026-11-30 at 00:55:21 UTC.
The source inventory comes from tag `v1.4.0`, commit
`dd976c88e8b511d80b5c694f3c2e33cdaa62bc8c`.

| Archive evidence | Value |
| --- | --- |
| npm | [Version metadata](https://registry.npmjs.org/legato-ui/1.4.0) · [Tarball](https://registry.npmjs.org/legato-ui/-/legato-ui-1.4.0.tgz) |
| Registry integrity | `sha512-5EAd4LJ5nTChEqUztp+dBQVPXwvUOgUzyAyXyAEIiErYICxVfpiedMJ4P4Jyl4vDZjpNk/Aczfz9iprQu/7Ecw==` |
| Archive SHA-256 | `4d1010d66ffd9191758c2ef93329635107bafdc08d6cb717ec56276c67bcd908` |
| Archive size and contents | 1,287,786 bytes and 367 files, including 166 declaration files |
| Public inventory | 72 components, 288 named root declaration exports, 591 CSS classes, 587 tokens and 7 themes |

The npm archive matched the release job's SHA-512. Its extracted files match
the Actions artifact byte for byte. The 162 published stylesheets, including
all seven theme files, match the tagged sources. All frozen declarations come
from the npm archive and use LF-normalized SHA-256 hashes in the contract.
[Publish job](https://github.com/whitewolf06/legato-ui/actions/runs/46330629263/job/141561987255) · [Actions archive](https://github.com/whitewolf06/legato-ui/actions/runs/46330629263/artifacts/15338236708) · [Contract inventory](contract.json)

Both consumers carry forward the 1.3.0 fixture. The Vue consumer covers both
forms of `WlCalendar.disabledDates`. The ESM consumer imports
`parseWlThemeConfig` and `createWlTheme` from `legato-ui/theme` and checks the
generated delta theme. [Vue consumer](consumer.vue) · [Theme consumer](consumer.mjs)
