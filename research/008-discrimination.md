# 008 · Two-alternative length comparison
16 December 2026. Internal pilot specification before simulation and data collection.

H006: on this display, an observer discriminates the relative step (4/3)/ψ − 1 above chance. No claim about preferences or natural laws. Primary outcome is correct choices at that single step. All other levels exploratory.

96 trials in random order. Six levels indexed −1 through 4 multiply the step by powers of two. At each level use base heights 160, 176, 192, 208 CSS px four times each, with independent fair left/right assignment. Two simultaneous vertical bars centered in a common frame. No feedback. Permit guesses. No timed exclusion. Discard incomplete sessions for primary analysis. Flag layout changes or unresolved rendered heights. Physical size, viewing distance and rasterization uncontrolled. One participant session cannot establish a population effect.

Report a descriptive 75% grid threshold only when that level and all higher levels reach 12 of 16. Mark lower and upper censoring. For the primary step only, compute exact upper binomial tail under fair independent guesses. Use α=.05 for one fixed session without repeats or selection. No inference from the best of six. Repeated participation, hardware cues or nonstationarity undermine generalization. Test implementation with 10,000 seeded fair-guess sessions, report nominal false positives and chance of a spurious descriptive threshold. No human sessions in simulation.

## Null calibration
[Fixed design](https://github.com/atelierolah-droid/psi/commit/1f061d5d57bd5ccca27c280eac0c5bbb36ffdda3) · [GitHub run](https://github.com/atelierolah-droid/psi/actions/runs/49680284647)

Run node test_vision.mjs. The generator from pebbles.mjs uses seed 16012026 for the synthetic design and guesses. Browser sessions instead use crypto.getRandomValues and export the complete sequence. Across 10,000 synthetic sessions 369 passed the primary cut, 386 reached a descriptive grid threshold, and 2,078 met the cut somewhere. The exact primary chance probability is (1820+560+120+16+1)/65536 = 3.8406%. Searching any of six independent levels raises this to 1−(1−2517/65536)^6 ≈ 20.94%. The simulation checks implementation only. H006 remains untested with humans.

The task presents a relative length increment, not a choice between named proportions. Nominal heights omit physical calibration. A full grid threshold at the minimum is left censored. Failure at the largest step is right censored. The display flag suppresses inference for layout mismatches or viewport resize. A stable layout does not exclude aliasing, zoom, side biases or learning. Exports contain no participant identifier. Browser test sessions use accelerated timers and never enter the results.
