# Legato UI roadmap

The latest published release is [Legato UI 1.4.0](docs/maintainers/releases.md).
For the package rename and upgrade steps, see the [1.2.0 migration guide](docs/migration-1.2.0.md).

## 1.4.0 — released

The stable release was published to npm `latest` on 2026-11-30.

- The component catalog now has 72 components. The ten GAVIAUI-27 additions span compact
  components, step and menu navigation, and shared tree selection.
- Add VirtualList, DataTable, opt-in virtualization for selection controls and
  new Table options.
- Expose selective CSS imports and preserve the full stylesheet entry point.
- Maintain four active themes. Keep three frozen themes in the package through
  1.x. [Upgrade and theme migration](docs/migration-1.4.0.md)

## Release history

Gavia UI **1.0.0** was published to npm `latest` on **2026-10-25**.
The [release record](docs/archive/release-history.md#release-100) preserves its
source, exact-archive checks and registry evidence. The owner accepted production
use on 2026-10-27; manual NVDA/VoiceOver checks remain an accepted limitation.

<a id="before-10"></a>
<a id="before-1-0"></a>

## Delivered in 1.0

The release completes the pre-1.0 library work: typed models and list slots,
keyboard/ARIA and overlay improvements, app-scoped services, package and SSR
consumer checks, five themes, variable Gavia Sans and the documentation site.
English fallback, semantic `tone`, canonical PT names, `dismissible` and explicit
Tooltip imports are covered by the [1.0 migration](docs/migration.md#migration-1-0).

The RC was published to `next` on 2026-10-24. The owner approved stable delivery
the following day, ending the originally planned two-to-four-week feedback
period early. That period and a separate 0.x warning release are historical
proposals, not remaining prerequisites for the already published 1.0.0.

## Release follow-up

- The immutable [1.0.0 API/consumer compatibility snapshot](packages/ui-kit/tests/fixtures/compatibility-1.0.0/README.md)
  is recorded from the verified published archive. Historical fixtures and the
  reviewed 1.0 migration policy remain preserved.
- The [1.1.0 API/consumer snapshot](packages/ui-kit/tests/fixtures/compatibility-1.1.0/README.md)
  is recorded from the published archive. Its frozen consumer covers both forms
  of `WlCalendar.disabledDates`.
- The [1.2.0 API/consumer snapshot](packages/ui-kit/tests/fixtures/compatibility-1.2.0/README.md)
  checks the renamed package and the published `legato-ui/theme` entry point
  in TypeScript and Node.
- The [1.3.0 API/consumer snapshot](packages/ui-kit/tests/fixtures/compatibility-1.3.0/README.md)
  covers the 581 published tokens and preserves both frozen consumer examples.
- The [1.4.0 API/consumer snapshot](packages/ui-kit/tests/fixtures/compatibility-1.4.0/README.md)
  records 72 components and seven theme files from the verified npm archive.
  Both the 1.3.0 and 1.4.0 compatibility checks pass against that archive.
- Complete the [manual accessibility protocol](docs/maintainers/manual-accessibility.md)
  when the required devices and screen readers are available. The accepted gap
  remains visible until there is dated evidence.
- All three starters were installed from the public registry and built with
  `legato-ui@1.2.1` on 2026-11-23. The [release record](docs/maintainers/releases.md#starter-acceptance-for-121)
  includes the browser checks and the Nuxt SSR result.
- External announcements remain optional, unsent
  [drafts](docs/maintainers/release-announcements.md). Publication of the package
  does not authorize community posts or repository metadata changes.

### Historical pre-1.0 checklist

The former checklist is retained in the
[RC preparation record](docs/archive/release-candidate-1.0.0-rc.1.md) and
[quality snapshot](docs/archive/quality-through-1.0.md).
Source preparation, automated checks, manual acceptance and publication are
separate records; archived pending cells describe their preparation date.

## After 1.0

- WlList, WlKbd, WlSplitter, WlSkipLink and WlVisuallyHidden.
- WlRelativeTime/WlTime, WlBanner, WlRating, WlDateTimePicker and WlThemeSwitcher.
- Each addition needs its own public contract, working example and EN/RU guide.
- Selective icon imports.
- A CSS-only distribution for projects without Vue: shared tokens, primitives,
  themes and component styles with HTML examples. This is a proposal, not a
  published package; interactive behavior and any optional JavaScript need a
  separate contract before implementation.
- Stylelint, Vitest Browser Mode, role-based test improvements, mutation testing
  and a reusable ESLint configuration.
- Continue separate supplemental Linux visual coverage; Windows/Chromium remains
  the primary screenshot environment.

## Boundaries

Business logic, requests, router/store ownership and API clients remain in the
application. Vue `^3.4.0` is the library's only required peer; the minimum
TypeScript consumer remains 5.4. Public namespaces and CSS paths stay stable.
Themes use shared component code, plain CSS and explicit imports.
Public changes require migration review;
fixtures and screenshot baselines are never replaced just to pass a gate.

The [documentation index](docs/README.md) separates user guides and maintainer
procedures. The [documentation archive](docs/archive/README.md) preserves earlier
milestones, preparation reports and dated measurements.
The complete original findings and post-1.0 acceptance criteria remain in the
[archived review](https://github.com/whitewolf06/legato-ui/tree/archive/review-2026-10/review).
