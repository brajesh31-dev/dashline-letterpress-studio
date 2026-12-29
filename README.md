# Dashline Letterpress Studio

![Original printed-rule study](site/art/cover.svg)

A fictional editorial graphic exhibition about interrupted rules, with four independent vector plates and a functional continuous-arclength dash instrument. No actual letterpress machinery, print service, physical geometry data, manufacturing guidance or client work is represented.

## Four original studies

| Plate | Guide length | Opening dash / gap / phase |
| --- | ---: | --- |
| Step register | 420 toy units | 20 / 10 / 0 |
| Diagonal interval | 400 toy units | 30 / 15 / 10 |
| Corner proof | 500 toy units | 40 / 20 / 15 |
| Open bracket | 620 toy units | 10 / 25 / 20 |

[Home](site/index.html), [Plates](site/work.html), [Dash bench](site/bench.html), [Method](site/method.html), [Studio](site/studio.html), [Privacy](site/privacy.html). [Model](docs/MODEL.md), [Design](docs/DESIGN.md), [Accessibility](docs/ACCESSIBILITY.md), [Testing](docs/TESTING.md), [Security](SECURITY.md), [Contributing](CONTRIBUTING.md), [Support](SUPPORT.md).

## Actual instrument

Select one of four fixed open polylines, dash 10–40 in tens, gap 5–25 in fives, and phase advance 0–60 in fives. A guide is traversed by cumulative toy arclength rather than restarting at every segment. A period is dash+gap. Advance phase modulo period; the on-interval family starts at −wrappedPhase and repeats by period. Clip each interval to the guide's [0,total] range; keep only positive-length intervals. Each visible interval has its own true SVG path through interpolated endpoints and every intervening original corner. Numeric receipts show count, total length, covered length, fraction and phase. Selecting an interval highlights its actual path and prints exact interval bounds and rounded coordinate list.

```text
open polyline + dash/gap/phase draft
                ↓ Apply
         cumulative segment lengths
                ↓
     periodic on-interval family and clipping
                ↓
     interpolate both endpoints + intervening corners
              ↙                  ↘
     actual SVG paths          numerical receipts
```

Default Step length420 with 20/10/0: 14 intervals, covered280, fraction66.67%. First dash [0,20] d='M 20 40 L 40 40'; fourth dash [90,110] crosses a corner and uses d='M 110 40 L 120 40 L 120 50'. Changing to 40/25/60 produces 7 intervals and 265 covered units, 63.10%; first dash [5,45], last truncated [395,420]. At 20/10/60 the phase wraps to zero without changing dash geometry. Archive Diagonal preset length400 with 30/15/10 yields ten intervals, covered265 (66.25%) with partial first and last. Draft settings do not change applied geometry until Apply; Undo restores previous complete state, Reset restores opening preset, history cap32. Selection is an inspection only, not a geometry transaction.

## Run and verify

Serve site/ using static files and ES module MIME. Node24 npm test checks every bounded setting (4×4×5×13=1040) against an independent unit-mask interval oracle and separately calculated unit endpoints; 14,976 actual intervals plus exact subpath lengths and covered fraction are tested. Additional normalization, phase wrap, exact corner path and transaction tests pass in the in-memory candidate. Browser fixture checks actual SVG path d, computed stroke and positive guide dimension/actual arclength for horizontal/vertical/diagonal paths, exact selected corner, partial endpoints, draft isolation, keyboard and touch, Undo/Reset/phase wrap, archive, original art, overflow and custom404 over four widths × two motion settings. Actual hosted and independent public verification is recorded below.

No real machinery, physical print production, manufacturing, navigation, external runtime, audio, accounts, personal data, transactions, license, release or registry grant.

## Verified results · 29 December 2026

- [Pages run 52499248501](https://github.com/brajesh31-dev/dashline-letterpress-studio/actions/runs/52499248501): both Node suites passed, all 1,040 bounded settings and 14,976 intervals; real Chromium browser matrix, artifact and deployment passed. Separate verification of the exact published model checked 17,056 assertions for interval masks, covered arclength and actual polyline subpath lengths.
- [CodeQL run 52499248532](https://github.com/brajesh31-dev/dashline-letterpress-studio/actions/runs/52499248532): actual JavaScript/TypeScript scan logs reported 4/4 JavaScript and 2/2 Actions files; Actions invocation separately reported 2/2 and both analyses uploaded successfully.
- Independent [live bench](https://brajesh31-dev.github.io/dashline-letterpress-studio/bench.html) confirmed Step guide 420 units, 14 visible dashes, 280 covered (66.67%); actual selected fourth SVG path M 110 40 L 120 40 L 120 50 retained the exact intervening corner. Native keyboard End on three sliders preserved applied geometry until Apply; 40/25/60 yielded 7 dashes, 265 covered (63.10%), first M 25 40 L 65 40 and last M 275 180 L 300 180. Undo then phase60 at20/10 wrapped to0/30, exact identical path strings; Reset restored default. Archive Diagonal preset yielded 400 guide units, 10 intervals, 265 covered (66.25%), first M 20 180 L 32 164 and last M 257 176 L 260 180. Original home art rendered; observed desktop document width did not exceed viewport. Hosted browser tests, not the independent live check, provide actual native getTotalLength measurements.
- Repository main only, zero open pull requests/issues; actual Malware, Dependabot, Code scanning and Secret scanning showed zero open findings at inspection. These observations are time-bounded, not a guarantee of perfect security. No real print production guidance, license or distribution registry claims.
