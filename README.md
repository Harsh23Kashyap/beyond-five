# Beyond Five

An ensemble forecast desk and public-record reanalysis related to **Pre-training under infinite compute** (Kim, Kotha, Liang, Hashimoto). Select a published training configuration, compare two fixed curve families, remove an observation, and export a source-bound review.

Website: https://harsh23kashyap.github.io/beyond-five/

## Result

57 measured evaluation losses, nine configurations, three with larger held-out ensembles (13 points). Family-mean held-out absolute loss error: reciprocal 0.00149667, power 0.00204493. This narrow descriptive comparison does not establish a universal winner or an infinite-compute limit. Deletion sensitivity is not a confidence interval. No new model training was performed.

The protocol, observed inputs, runner and arithmetic checker were frozen at `818e1fc` before scoring. A fresh execution reproduced the output bytes. See [FINDINGS.md](FINDINGS.md), [PROTOCOL.md](PROTOCOL.md), and the paper/source reading ledgers. The missing K=2 measurement remains missing.

## Run

Python 3.14 was used locally, with versions in requirements.lock. The saved-evidence checker itself uses only the standard library.

```
python -m venv .venv
.venv/bin/pip install -r requirements.lock
.venv/bin/python study/run.py
.venv/bin/python study/check.py
.venv/bin/python study/check_site.py
node study/check_engine.mjs
python -m http.server 4555 --directory website
```

`study/run.py` rewrites deterministic scientific output. Check its hash against EVIDENCE_SEAL.json after reproduction. Website interaction tests must preserve that seal.

## Sources and attribution

- Paper: https://arxiv.org/abs/2509.14786
- ICLR 2026: https://proceedings.iclr.cc/paper_files/paper/2026/hash/79682ef54677a2cb3dfb8383b372037f-Abstract-Conference.html
- Official Marin source, Apache 2.0, pinned at `2374743eafba8e8687b05e0ba6ed1fc96a0880a6`: https://github.com/marin-community/marin/tree/2374743eafba8e8687b05e0ba6ed1fc96a0880a6/experiments/data_efficiency
- Public WandB evaluation project: https://wandb.ai/stanford-mercury/suhas-eval-data-efficiency

The fitted equations are independently implemented here with documented source settings. Full training code or the entire Marin repository has not been reproduced. Raw acquired source caches remain local; the public observations identify original run names and acquired-history hashes. The arithmetic checker does not independently solve the optimizer. No endorsement or collaboration is implied.
