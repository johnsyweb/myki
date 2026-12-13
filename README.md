# myki 365-day Pass calculator

Work out whether locking in a half-price 365-day myki Pass before
**31 December 2026** is worth the commitment for your commute, weekend trips,
and fare type.

**Live:** [www.johnsy.com/myki/](https://www.johnsy.com/myki/)

## Features

- Full fare, concession, and Youth (under 18) paths
- Zone 1+2 or Zone 2 only
- Weekday + weekend travel days, leave weeks
- Blunt buy / skip verdict with break-even days
- Compares half-price Pass vs full 2027 myki Money vs full-price Pass
- Optional two-year / second Pass model
- Deadline banner that flips after half-price ends
- Shareable URL state
- Official Transport Victoria / Youth myki links

## Development

Uses [aube](https://aube.sh) (paranoid mode) via mise.

```bash
mise install
./script/ci-install
aube exec playwright install chromium   # once, for icon/OG generation
aube test
aube dev
```

Quality gates (also via `aube run precommit` or `./script/cibuild`):

```bash
aube run format
aube run lint
aube run type-check
aube test
aube run build
```

## Notes

Not official advice. Fare figures follow Transport Victoria Schedule 1 /
Schedule 1A metropolitan tables as verified in December 2026. Always confirm
live fares before buying.
