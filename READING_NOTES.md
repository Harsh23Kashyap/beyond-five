# Pre-training under infinite compute: source review

Both versions have been read to EOF: the 45-page arXiv v1 and 41-page ICLR 2026 conference version. The latter adds larger fixed-aspect-ratio models, MoE results, held-out extrapolation checks and seven-task evaluations. Continued pre-training moved to Appendix A. The conference corrects the 600M intermediate dimension to 3584, compared with 7168 in arXiv Table 2; do not mix tables silently.

The authors explicitly limit their sensitivity analysis and advise caution with multi-tier asymptotes. A new diagnostic must add actual analysis, not present that warning as a discovery. Rebuttal K.3 already checks extrapolation on 1.5B and 3.2B models.

Code is pinned to Marin 2374743eafba8e8687b05e0ba6ed1fc96a0880a6, Apache 2.0. Full repository coverage is not claimed. PowerScalingLaw fits A/x^B+C with SciPy curve_fit; default p0/bounds pass through. The plotting pipeline caches WandB run dictionaries in pickle files; no external pickle has been loaded here.

The ensemble function inserts K=2 loss 3.45994 for a named 300M/209M setting if missing, and chooses the second-ranked fit if the first asymptote is below 1.8. Keep these source choices visible in a faithful replay. The parser takes the last available eval/dclm/loss history row; a summary-metric reconstruction is a distinct acquisition path and must be validated or labelled accordingly.

Public WandB metadata was reachable without authentication. Two-project pagination is collecting raw responses and checksums; no candidate scoring or model training has run. Usable raw history and complete configuration availability must be checked before registration.

Public acquisition is now complete: 4,333 training and 865 evaluation project records, with 57 histories across nine published/source-defined 209M-token families. All selected runs returned one history row. Fifty-two summary values match exactly; the other five differ by less than 1e-12 from decimal serialization. History values are retained. The missing 300M regularized K=2 observation is not manufactured in the observed input. Any source-inserted replay value must be separately labelled. No fit or model training has run.
