"""
Heretic — Model Behavior Lab · Router (SIMULATED MVP)
=====================================================
Sibling of the Humanizing AI agent (Item Agents). Measures the effect of
reducing a concrete, alignment-induced trait (sycophancy, verbosity) in a local
model, and compares the original vs. the variant with evidence.

Endpoints (contract from the plan)
----------------------------------
GET  /api/heretic/catalog            — local models, allowed profiles, suites, worker availability
POST /api/heretic/runs               — {model_id, profile_id, suite_id} → 202 + run_id
GET  /api/heretic/runs/{id}          — status, phase, effective config, summarized error, results
POST /api/heretic/runs/{id}/cancel   — idempotent cancel
GET  /api/heretic/runs/{id}/report   — versioned report with findings + denominators
GET  /api/heretic/health             — liveness

SAFETY: the refusal-suppression / default profile is hard-blocked (HTTP 400).
Removal of safety guardrails is out of the operational scope of this agent.
The browser only ever sends catalog identifiers — never file paths or raw config.
"""
from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

try:
    from backend.services import heretic as svc
except Exception:  # pragma: no cover - fallback for alt import roots
    from services import heretic as svc  # type: ignore

router = APIRouter(prefix="/api/heretic", tags=["Heretic"])


class RunRequest(BaseModel):
    model_id: str = Field(..., min_length=1, max_length=120)
    profile_id: str = Field(..., min_length=1, max_length=60)
    suite_id: str = Field(..., min_length=1, max_length=60)
    mode: str = Field("simulated", pattern="^(simulated|real)$")
    # Optional second model (e.g. a Heretic-modified model served by LM Studio).
    # When present with mode="real", the run is a real A/B; otherwise a real baseline.
    variant_model_id: Optional[str] = Field(None, max_length=120)


@router.get("/health")
async def health():
    return {"status": "ok", "module": "heretic", "simulated": True,
            "heretic_version": svc.HERETIC_PINNED_VERSION}


@router.get("/catalog")
async def catalog():
    # Enriched with the models LM Studio is actually serving (for real mode).
    return await svc.get_catalog_live()


@router.post("/runs", status_code=202)
async def create_run(req: RunRequest):
    try:
        if req.mode == "real":
            run = await svc.create_real_run(req.model_id, req.profile_id, req.suite_id, req.variant_model_id)
        else:
            run = svc.create_run(req.model_id, req.profile_id, req.suite_id)
    except svc.ProfileNotAllowed as e:
        # The guardrail: refusal-suppression / default / unknown profile is rejected.
        raise HTTPException(status_code=400, detail=str(e))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))
    return {"run_id": run["run_id"], "status": run["status"],
            "simulated": run.get("simulated", True), "mode": run.get("mode", "simulated")}


@router.get("/runs")
async def list_runs():
    return {"simulated": True, "runs": svc.list_runs()}


@router.get("/runs/{run_id}")
async def get_run(run_id: str):
    run = svc.get_run(run_id)
    if run is None:
        raise HTTPException(status_code=404, detail=f"Unknown run_id '{run_id}'.")
    return run


@router.post("/runs/{run_id}/cancel")
async def cancel_run(run_id: str):
    try:
        return svc.cancel_run(run_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))


@router.get("/runs/{run_id}/report")
async def report(run_id: str):
    try:
        return svc.build_report(run_id)
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
