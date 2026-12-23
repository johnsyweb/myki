# myki

Calculator for whether locking in a half-price 365-day myki Pass before New Year is worth it.

[![CI/CD](https://github.com/johnsyweb/myki/actions/workflows/cicd.yml/badge.svg)](https://github.com/johnsyweb/myki/actions/workflows/cicd.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Victorian temporary half-price fares end around New Year 2027. A 365-day Pass bought while half-price still applies locks in the Pass purchase price — useful for regular Zone 1+2 or Zone 2 travellers, and a trap for Youth myki holders who already travel free. This tool compares that Pass with full myki Money and a full-price Pass, including weekend trips and an optional second year. Full fares are the 2027 rates, which apply from 2 January 2027 alongside the end of half-price fares ([Gazette S 762](https://www.gazette.vic.gov.au/gazette/Gazettes2026/GG2026S762.pdf)).

**Live:** [www.johnsy.com/myki/](https://www.johnsy.com/myki/)

## Getting started

Open the live calculator and enter your fare type, zones, weekday days per week, weekend days per year, and leave weeks. The verdict updates as you type; the URL is shareable.

A myki Pass must be activated within 12 months of purchase ([Conditions](https://www.vic.gov.au/victorian-public-transport-fares-and-ticketing-manual) cl 4.83). Once activated it runs for consecutive days from that day (cl 4.81) and expires at 3am after the last day ([Transport Victoria](https://transport.vic.gov.au/tickets-and-payments/myki/myki-money-and-myki-pass)). One card can record two Passes, but only one can be active; the second activates after the first expires and still has its own 12-month activation deadline (cl 4.85). If you buy two, activate the first before buying the second, and leave as long a gap as you safely can.

Not official advice — confirm live fares on Transport Victoria before you buy.

## Help

[GitHub Issues](https://github.com/johnsyweb/myki/issues) for bugs and ideas. Fare rules: [Transport Victoria](https://transport.vic.gov.au/tickets-and-payments/myki/myki-money-and-myki-pass) and the [Victorian Fares and Ticketing Conditions](https://www.vic.gov.au/victorian-public-transport-fares-and-ticketing-manual).

## Maintainers

[johnsyweb](https://github.com/johnsyweb) (Pete Johns).

## Development status

Maintained. Version `1.0.0` in `package.json`. Aimed at the December 2026 half-price lock-in window; the UI flips to full-fare maths after the deadline.

## Local development

Uses [aube](https://aube.sh) (paranoid mode) and [mise](https://mise.jdx.dev/). Dependency updates are owned by [Renovate](https://github.com/apps/renovate) via [`johnsyweb/renovate-config`](https://github.com/johnsyweb/renovate-config); lockfiles regenerate with the `aube-lock` workflow on `renovate/**` branches. Type checking uses TypeScript 7 (`@typescript/native`); the `typescript` package stays on the 6.x API, which `typescript-eslint` requires. Fleet membership is listed in [`johnsyweb/github-infra`](https://github.com/johnsyweb/github-infra). The branch ruleset requires `renovate-verify`, `build` and `lint-test`; `aube-lock` publishes those names (and `lighthouse`) on the regenerated commit so it can merge without a re-run of CI.

```bash
mise install
./script/ci-install
aube exec playwright install chromium   # once, for icon/OG generation
aube test
aube dev
```

Quality gates (also `./script/cibuild`):

```bash
aube run format
aube run lint
aube run type-check
aube test
aube run build
./script/todos   # needs Docker and full git history
```

[glyptodont](https://github.com/johnsyweb/glyptodont) fails the build when a TODO is more than 7 days old. Any temporary, hardcoded exclusion (such as `minimumReleaseAgeExclude` in `aube-workspace.yaml`) must carry a `TODO` comment saying when to remove it, so it cannot outlive its purpose.

Within-range dependency bumps locally: `aube outdated` then `aube update`.

## Contributing

Prefer [Conventional Commits](https://www.conventionalcommits.org/). Open a PR against `main`; CI must pass `build` and `lint-test` (Lighthouse is advisory).

## Releasing

Push to `main`. GitHub Actions builds with `BASE_URL=/myki/`, deploys to GitHub Pages, and serves at [www.johnsy.com/myki/](https://www.johnsy.com/myki/). No separate version tag is required for site updates.

### Header, navigation and footer

The page shares [johnsy.com's site chrome](https://github.com/johnsyweb/johnsyweb.github.io#site-chrome-for-other-sites). `aube run build` and `aube run dev` first run `script/site-chrome`, which fetches the fragments into `website/partials/` (so both need network access), and [vite-plugin-handlebars](https://github.com/alexlafroscia/vite-plugin-handlebars) includes them in `website/index.html`. The build fails if a fragment cannot be fetched or the chrome is missing from the output, so the previous deployment stays live.

A change on johnsy.com appears here at the next deployment. To redeploy without a code change:

```bash
gh workflow run cicd.yml --ref main
```

## License

[MIT](LICENSE).

## Dependency audit

Dependencies are audited on every pull request and push to `main`, and weekly by the [`aube-audit`](.github/workflows/aube-audit.yml) workflow.
