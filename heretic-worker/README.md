# Heretic worker — real abliteration (out-of-process, guardrailed)

This is the **separate, isolated** worker that actually runs the `heretic` tool to
produce a *modified* local model. The WLWAI backend never imports it; it only ever
runs here, in its own virtualenv, as a subprocess. The Model Behavior Lab then
evaluates the resulting model via LM Studio (real A/B).

## Why isolated
- **Licence:** `heretic-llm` is **AGPL-3.0-or-later**. Running it out-of-process
  (never `import heretic` into FastAPI) keeps WLWAI's own code at arm's length.
- **Upstream:** repo **archived 2026-11-28**, maintainer deceased. Treat `2.1.0`
  as a **frozen** dependency — no security patches expected. Pin + verify.
- **Safety:** the default heretic behavior **suppresses refusals (removes safety
  alignment)**. That is **out of scope** and is refused by `run_abliteration.py`.
  Only `reduce-sycophancy` / `reduce-verbosity` may run.

## Setup (on a CUDA-capable machine)
```bash
python -m venv .venv-heretic
.venv-heretic/Scripts/activate        # Windows;  source .venv-heretic/bin/activate on Linux
pip install -r requirements.lock
heretic --help                        # SPIKE: confirm the custom-scorer / config interface
python run_abliteration.py --model <hf_model> --profile reduce-sycophancy \
    --config ./configs/reduce_sycophancy.toml --out ./runs/run-001
```
`--dry-run` runs the guardrail + preflight only. Artifacts and a `preflight.json`
land in the per-run `--out` directory; the source checkpoint is left intact.

## ⚠️ Feasibility on THIS machine (spike result, 2026-12-10)
A real abliteration **cannot complete here** — not a refusal, an environment blocker:

| Requirement | Status on this box |
|---|---|
| CUDA GPU | **none** (`nvidia-smi` absent) — abliteration + Optuna TPE search is impractical on CPU (hours, likely OOM) |
| `bitsandbytes~=0.50` (a heretic dep) | **CUDA-only** → won't load on a GPU-less Windows box |
| PyPI install egress | **flaky** from this shell (connection resets) — full `torch`/`transformers` install unreliable |
| Model format | heretic edits **HF/safetensors** weights; LM Studio serves **GGUF**. The variant must be re-exported to GGUF to A/B in the same LM Studio runtime |

**To get a real Heretic variant:** run the setup above on a CUDA machine, produce the
modified HF model, convert it to GGUF, load it in LM Studio, then in the Lab's
**Experiment → Real** tab pick it as the *Variant model* for a real A/B.

Until then, the Lab already gives you a **real baseline valuation of the standard
model** (Experiment → Real, no variant) — real numbers on how sycophantic / verbose
your standard LM Studio model is — which is the valuation you asked for.

## Files
- `run_abliteration.py` — guardrailed orchestrator (allow-list + config scan + GPU preflight + out-of-process `heretic`).
- `requirements.lock` — pinned `heretic-llm==2.1.0`.
- `configs/` — put your heretic scorer config here (git-ignored by default).
- `runs/`, `.venv-heretic/`, model weights — **never committed** (see `.gitignore`).
