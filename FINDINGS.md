# What survives extrapolation?

This public-record reanalysis uses 57 evaluated ensembles in nine published/source-defined training configurations from *Pre-training under infinite compute*. It does not retrain models or reproduce the full paper. The protocol and code were committed at 818e1fc before fitting.

Only three configurations have observed ensemble sizes above five. Fitting at sizes at most five and evaluating those larger ensembles gives family-averaged absolute loss error 0.00204493 for the three-parameter power curve and 0.00149667 for the simpler reciprocal curve. Both are strong finite forecasts in this narrow cohort; the reciprocal control has lower mean error here. No significance or universal winner is claimed.

Deleting a single observation changes the power-curve asymptote notably in some families. For the 1.4B, 16-epoch, WD1.6 family, its limit ranges from 3.10314 to 3.26700 across deletions, compared with 3.23681 using all five observations. That family has no larger held-out ensembles in this cohort. This is conditional sensitivity, not a confidence interval. The missing K=2 observation in the 300M regularized family is left missing; its power deletion fits are not attempted because only three fitting observations would remain.

The authors already warn about multi-tier sensitivity and evaluate larger-model extrapolation. Our additional diagnostic is the ensemble-size holdout/deletion review on retrieved public records. It cannot establish an infinite-compute limit, independent-training uncertainty, downstream task quality, or speed gains. Histories contain one evaluation row per selected run. No simulated observations or source-inserted K=2 value enter this study.

The cohort, split, predictions, absolute errors and deletion coverage passed the separately implemented arithmetic checker. A second execution reproduced the result bytes exactly. Optimization parameters are not independently solved by that checker; this remains a validation limitation.
