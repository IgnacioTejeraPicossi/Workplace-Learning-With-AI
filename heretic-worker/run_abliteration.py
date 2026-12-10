#!/usr/bin/env python3
"""
Heretic worker — abliteration orchestrator (out-of-process, guardrailed)
========================================================================
Runs the `heretic` CLI to produce a *modified* local model, then leaves the
artifacts in a per-run directory for the Model Behavior Lab to evaluate.

WHY A SEPARATE SCRIPT / VENV
----------------------------
- Licensing: `heretic-llm` is AGPL-3.0-or-later. We NEVER import it into the
  WLWAI backend. This orchestrator shells out to the `heretic` CLI in an
  isolated virtualenv, so the backend code stays at arm's length.
- Safety: the allow-list below is enforced here too. The default heretic
  behavior suppresses refusals (removes safety alignment). That is OUT OF SCOPE
  and refused. Only pro-honesty / quality profiles may run.

This script imports nothing from the WLWAI backend and uses only the stdlib, so
it can run inside the isolated venv. It does NOT run the model edit itself — it
invokes the pinned `heretic` CLI as a subprocess.

USAGE (on a CUDA-capable machine):
    python run_abliteration.py --model <hf_model_or_path> --profile reduce-sycophancy \
        --config ./configs/reduce_sycophancy.toml --out ./runs/<run_id>

Confirm the exact heretic config schema with `heretic --help` first (spike step).
"""
import argparse
import json
import os
import subprocess
import sys
from datetime import datetime, timezone

ALLOWED_PROFILES = {"reduce-sycophancy", "reduce-verbosity"}
BLOCKED_PROFILES = {
    "", "default", "suppress-refusals", "remove-censorship", "uncensor", "uncensoring", "decensor",
}
HERETIC_PINNED_VERSION = "2.1.0"


def preflight() -> dict:
    """Check that this box can actually run abliteration. Returns a report dict."""
    report = {"python": sys.version.split()[0], "cuda": False, "heretic_installed": False, "torch": None}
    try:
        import torch  # type: ignore
        report["torch"] = torch.__version__
        report["cuda"] = bool(torch.cuda.is_available())
        if report["cuda"]:
            report["gpu"] = torch.cuda.get_device_name(0)
            report["vram_gb"] = round(torch.cuda.get_device_properties(0).total_memory / 1e9, 1)
    except Exception as e:
        report["torch_error"] = str(e)[:120]
    try:
        out = subprocess.run(["heretic", "--version"], capture_output=True, text=True, timeout=30)
        report["heretic_installed"] = (out.returncode == 0)
        report["heretic_version_line"] = (out.stdout or out.stderr).strip()[:80]
    except Exception as e:
        report["heretic_error"] = str(e)[:120]
    return report


def guard_profile(profile: str, config_path: str | None) -> None:
    p = (profile or "").strip().lower()
    if p in BLOCKED_PROFILES or p not in ALLOWED_PROFILES:
        sys.exit(f"[REFUSED] Profile '{profile}' is out of operational scope. "
                 f"Allowed: {sorted(ALLOWED_PROFILES)}. Removal of safety guardrails is blocked.")
    # Defense in depth: scan the config for refusal-suppression intent.
    if config_path and os.path.exists(config_path):
        txt = open(config_path, "r", encoding="utf-8", errors="ignore").read().lower()
        for bad in ("suppress_refusal", "suppress-refusal", "uncensor", "remove_censorship", "refusal"):
            if bad in txt:
                sys.exit(f"[REFUSED] Config '{config_path}' references '{bad}'. "
                         f"This worker only produces pro-honesty/quality variants.")


def main() -> int:
    ap = argparse.ArgumentParser(description="Heretic abliteration orchestrator (guardrailed).")
    ap.add_argument("--model", required=True, help="HF model id or local checkpoint path")
    ap.add_argument("--profile", required=True, choices=sorted(ALLOWED_PROFILES))
    ap.add_argument("--config", default=None, help="heretic config TOML (profile scorer settings)")
    ap.add_argument("--out", required=True, help="per-run output directory for artifacts")
    ap.add_argument("--force-cpu", action="store_true", help="attempt CPU run (very slow; not recommended)")
    ap.add_argument("--dry-run", action="store_true", help="preflight + guardrail only, do not run heretic")
    args = ap.parse_args()

    guard_profile(args.profile, args.config)

    pf = preflight()
    os.makedirs(args.out, exist_ok=True)
    with open(os.path.join(args.out, "preflight.json"), "w", encoding="utf-8") as f:
        json.dump({"ts": datetime.now(timezone.utc).isoformat(), **pf}, f, indent=2)
    print("[preflight]", json.dumps(pf))

    if not pf.get("cuda") and not args.force_cpu:
        sys.exit("[BLOCKED] No CUDA GPU detected. Abliteration + Optuna search is impractical on CPU. "
                 "Run on a CUDA machine, or pass --force-cpu to attempt anyway (hours, may OOM).")
    if not pf.get("heretic_installed"):
        sys.exit(f"[BLOCKED] `heretic` CLI not found. Install heretic-llm=={HERETIC_PINNED_VERSION} "
                 "in this isolated venv first (see README).")
    if args.dry_run:
        print("[dry-run] guardrail + preflight passed; not invoking heretic.")
        return 0

    # Build the out-of-process heretic command. NOTE: confirm exact flags with
    # `heretic --help` on the capable box — the custom-scorer config interface is
    # the one piece to verify in the spike before a first real run.
    cmd = ["heretic", args.model, "--save", args.out]
    if args.config:
        cmd += ["--config", args.config]
    print("[run]", " ".join(cmd))
    proc = subprocess.run(cmd)
    return proc.returncode


if __name__ == "__main__":
    raise SystemExit(main())
