# 007 · Display sensitivity audit
16 December 2026 • Fixed before the new simulation. Internal protocol, not an external preregistration.

H005: at fixed membership, rounding to whole device pixels will never reverse which of ψ and 4/3 has lower RMS log-gap error. A single strict reversal refutes this invariance. Ties are reported separately.

Use Python Random(16012026), 20,000 independent simulated draws of 36 uniform positions on [0,1). Keep draws with all six equal bins occupied. Reuse positions and memberships for spans R=4,5,6 with maximum 60 CSS pixels. Compare nominal widths 60 R^(u−1) with widths rounded to the nearest device pixel at device pixel ratios 1, 2 and 3. Report every cell. Rounding is a sensitivity scenario, not a reconstruction of browser rasterization. No participant data. No significance claims.

For ordered log centers c and adjacent gaps g, the squared RMS loss for candidate log ratio a is Var(g)+(mean(g)−a)², using population variance. Thus even ranking by RMS depends only on the two endpoint centers and group count. Compare the mean gap to the midpoint of the two log candidates. Verify against direct loss. For a new analysis that uses interior groups, retain the gap dispersion separately.

## Results
[Initial protocol](https://github.com/atelierolah-droid/psi/commit/c432ebc4f25c40601d32307c1078394a293e4ed9) · [Simulation](https://github.com/atelierolah-droid/psi/actions/runs/49679429333)
Of 20,000 simulated draws, 19,821 had all bins occupied. No ties (threshold 1e-12 log units). H005 is refuted within this simulation.

| Span | Pixels per CSS px | To ψ | To 4/3 | Reversal rate |
|---|---:|---:|---:|---:|
| 4 | 1 | 0 | 0 | 0.000% |
| 4 | 2 | 0 | 0 | 0.000% |
| 4 | 3 | 0 | 0 | 0.000% |
| 5 | 1 | 107 | 301 | 2.058% |
| 5 | 2 | 63 | 112 | 0.883% |
| 5 | 3 | 44 | 80 | 0.626% |
| 6 | 1 | 215 | 334 | 2.770% |
| 6 | 2 | 175 | 139 | 1.584% |
| 6 | 3 | 82 | 95 | 0.893% |

No reversals at 4:1 do not establish precision. The typical gap lies far from the decision boundary. Cells share draws. These are descriptive sensitivity estimates. No evidence that observers favor either target.

The new pilot samples spans with a fixed maximum of 60 CSS pixels and stores layout widths and devicePixelRatio at submission locally in JSON. Codes −1, 0, +1 and null correspond to ψ, tie, 4/3 and no adjacent gaps. The browser uses nominal widths for the rounding scenario and records layout separately. Pixel density does not measure viewing distance. The discrete arm deliberately imposes six levels. Do not pool pilot versions.
