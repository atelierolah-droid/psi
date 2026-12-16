# 007 · Display sensitivity audit
16 December 2026 • Fixed before the new simulation. Internal protocol, not an external preregistration.

H005: at fixed membership, rounding to whole device pixels will never reverse which of ψ and 4/3 has lower RMS log-gap error. A single strict reversal refutes this invariance. Ties are reported separately.

Use Python Random(16012026), 20,000 independent simulated draws of 36 uniform positions on [0,1). Keep draws with all six equal bins occupied. Reuse positions and memberships for spans R=4,5,6 with maximum 60 CSS pixels. Compare nominal widths 60 R^(u−1) with widths rounded to the nearest device pixel at device pixel ratios 1, 2 and 3. Report every cell. Rounding is a sensitivity scenario, not a reconstruction of browser rasterization. No participant data. No significance claims.

For ordered log centers c and adjacent gaps g, the squared RMS loss for candidate log ratio a is Var(g)+(mean(g)−a)², using population variance. Thus even ranking by RMS depends only on the two endpoint centers and group count. Compare the mean gap to the midpoint of the two log candidates. Verify against direct loss. For a new analysis that uses interior groups, retain the gap dispersion separately.
