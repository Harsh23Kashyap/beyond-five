# Ensemble extrapolation audit — prospective protocol

This is a reanalysis of public evaluation records associated with *Pre-training under infinite compute*, not new model training or a full paper reproduction. Both paper versions and selected pinned source have been read. The authors already test larger-model extrapolation and warn about multi-tier sensitivity. This audit instead tests finite ensemble-size forecasting and observation-deletion sensitivity on the retrieved cohort.

## Frozen inputs

`study/observations.json`: 57 observed losses in nine source-defined 209M-token families. SHA256 is recorded in ACQUISITION_VALIDATION.json. Families were selected from the eight published benchmark configurations plus the explicit 1.4B/WD3.2 source exception, before fitting. Every available finished nonignored matching ensemble size is retained. Missing K=2 in one family remains missing. No synthetic source insertion is treated as an observation. Source history values are authoritative.

## Comparisons

For each family, use only observed K<=5 for fitting. Evaluate every observed K>5 as held out; families without these observations contribute only sensitivity diagnostics. Two fixed candidates: bounded power law A/K^B+C with A,B,C>=0, starting [1,.5,2], and nonnegative reciprocal law A/K+C. The latter is a simpler strong control. Both minimize squared error with SciPy curve_fit, maxfev=100000. No hyperparameter selection or retry with outcome-dependent starts. Record all exceptions and covariance warnings.

Primary descriptive metric: absolute held-out loss error, averaged per family then across eligible families. Also report each held-out prediction/error and the difference between methods. There are only three eligible families; no significance or population-generalization claim.

For each family/method, refit after deleting each fitting observation when remaining count exceeds parameter count. Report the range of fitted C and K=10 prediction, and every failure. These are conditional stability diagnostics, not confidence intervals or replicated training uncertainty. Do not rank by the most favorable asymptote or suppress unstable fits. Preserve the original full fit and all deletion outcomes.

## Application

A review desk will show observed versus predicted loss, held-out points, deletion sensitivity, and the missing observation explicitly. Users may inspect a family/method, choose a deletion, and export source-bound records. Explanations must distinguish observed finite losses from extrapolated limits. No improvement claim unless the recorded comparison supports it; even a better finite forecast does not establish a better model or correct infinite-compute limit.

## Verification and publication gates

Freeze this protocol, inputs, runner and independently implemented checker before first scoring. Checker verifies cohort counts, held-out separation, model predictions, all reported errors and deletion coverage. Reproduce outputs from frozen inputs. Preserve failures. Seal scientific files before website work. Verify useful interactions, responsive layout, keyboard labels, recovery and exports; report manual accessibility gaps. Publish exact Git commit and verify hosted files against its Pages artifact. No email or Gmail access.
