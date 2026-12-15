# 006 · Perception and the range effect
16 December 2026 · Simulation and pilot instrument

The institutional archive [secondary account, note 59](https://mediatum.ub.tum.de/doc/601007/601007.pdf#page=62) mentions 36 pebbles. The [foundation's account](https://domhansvanderlaan.nl/theory-practice/theory/the-plastic-number-series-8/) describes an architectural measure system. The original sorting instructions and measurements remain unverified. Our shapes are a new adaptation. See [Padovan review](005-padovan.md) for the distinction between ordering experience and a physical law.

## What the summary measures
For k groups, sort their mean log widths c₁,…,cₖ. The geometric mean of adjacent ratios equals exp((cₖ−c₁)/(k−1)) by cancellation. It ignores all interior centers. In k equal log bins over span R, the population centers of a log-uniform distribution have ratio R^(1/k). Choosing R and k can therefore manufacture a target. For a finite sample with all bins occupied, the expected log gap averaged over the bins is log(R)/k by conditional uniformity. Exponentiating this expectation does not give the arithmetic expectation of the ratio.

## Reproducible negative control
Run node simulate.mjs. See [results](../EXPERIMENTS.json) and [CI](https://github.com/atelierolah-droid/psi/actions/runs/49677621706).
10,000 deterministic seeds, 36 widths per seed. The continuous arm uses uniform log widths. The discrete arm uses six repeated levels as an instrument control and is excluded from these counts. Discard empty-bin trials for each k. A match means absolute relative deviation ≤ 1%. Categories overlap. The grid was exploratory and the span check followed the bin analysis.

For six bins, reuse the same normalized positions and memberships, changing only R.

| R | Eligible | ψ | 4/3 | Both |
|---|---:|---:|---:|---:|
| 4 | 4953 | 0 | 0 | 0 |
| 5 | 4953 | 1803 | 794 | 753 |
| 6 | 4953 | 1183 | 2162 | 1076 |

Descriptive ranking reverses between 5 and 6. This contradicts robustness of the numerical match in this model. It does not test the human hypothesis. No p-values or discovery claims.

## Pilot and next test
Share study.html directly before showing the overview. Participants choose groups freely. Model labels appear only after submission. One group yields no estimate. Export contains assigned CSS widths, not physical measurements. Pixel rounding, shape, scrolling, prior exposure and device scale may affect sorting. The six-level control is not evidence for a preferred group count. No data are uploaded.

H003 predicts that adjacent log gaps in free sorting stay closer to log ψ than log(4/3) across randomized spans on independent participants. Plan an independent confirmatory protocol before recruitment. Compare within-participant mean squared log errors against 4/3, √2, φ, 5/4 and a fitted range control trained separately. Use the participant as sampling unit, adjust simultaneous comparisons and require a resolution study. Treat unresolved differences as inconclusive. The current single-span pilot cannot test invariance or estimate a Weber threshold.
