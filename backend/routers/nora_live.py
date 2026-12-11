"""
Nora Live — server-side token minting for the Nuance Labs "Nuance Live" API.

Architecture (per https://docs.nuancelabs.ai/how-a-conversation-works):
  • Your page (browser)  — runs the @nuancelabs/js-sdk, shows the avatar (WebRTC).
  • Your server (THIS)   — holds the secret API key (nk_…), mints short-lived
                           session tokens (st_…). The key NEVER reaches the browser.
  • Nuance               — runs the persona + the realtime API.

This router is the "your server" piece: the browser asks us for a session token,
we call Nuance `POST /session-tokens` with our `NORA_API_KEY` (env var, never in
git) and the conversation settings, and hand back only the short-lived token.

SCOPE / SAFETY (see docs/nora-api-due-diligence.md):
  • Demo / test content only — do NOT pipe real user audio/video here; Nuance's
    terms grant a perpetual licence to train on Developer Content.
  • Key is read from the environment; if absent, endpoints degrade gracefully (503)
    so the app still boots and tests run offline.
"""
import os
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from backend.routers.andres_robot import _verify_token
from backend.db import nora_live_sessions

router = APIRouter(prefix="/api/nora", tags=["AI Bots"])

NUANCE_API = os.getenv("NORA_API_BASE", "https://api.nuancelabs.ai")
PLATFORM_URL = "https://platform.nuancelabs.ai"
PLAYGROUND_URL = "https://platform.nuancelabs.ai/playground"
_TIMEOUT = httpx.Timeout(20.0)


def _api_key() -> str:
    """The secret Nuance key (nk_…). Server-side only; never returned to a client."""
    return (os.getenv("NORA_API_KEY") or "").strip()


class SessionTokenRequest(BaseModel):
    # Settings forwarded verbatim to Nuance's /session-tokens (prompt, character,
    # tools, …) per https://docs.nuancelabs.ai/configure. `end_user_id` is always
    # overridden server-side with the signed-in user's id, so a policy pause stops
    # that user and not the whole account.
    settings: Dict[str, Any] = Field(default_factory=dict)


@router.get("/health")
async def health():
    return {"status": "ok", "module": "nora_live"}


@router.get("/config")
async def config(user=Depends(_verify_token)):
    """Non-secret config for the UI: whether a key is set + useful links. No key."""
    return {
        "configured": bool(_api_key()),
        "api_base": NUANCE_API,
        "platform_url": PLATFORM_URL,
        "playground_url": PLAYGROUND_URL,
        "sdk": "@nuancelabs/js-sdk",
        "note": "Demo/test content only — no real user data (see due-diligence).",
    }


@router.post("/session-token")
async def session_token(body: SessionTokenRequest, user=Depends(_verify_token)):
    """Mint a short-lived Nuance session token (st_…) for the browser SDK.

    The browser calls this; we call Nuance with the secret key and return only the
    token. 503 when the key isn't configured so the UI can show a clear message.
    """
    key = _api_key()
    if not key:
        raise HTTPException(
            status_code=503,
            detail="NORA_API_KEY is not configured on the server. Create a key at "
                   f"{PLATFORM_URL}/api-keys and set NORA_API_KEY (never commit it).",
        )
    uid = (user or {}).get("uid") or "wlwai-user"
    # Our id for the person wins over anything a client sent.
    payload: Dict[str, Any] = {**(body.settings or {}), "end_user_id": str(uid)}
    try:
        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            resp = await client.post(
                f"{NUANCE_API}/session-tokens",
                headers={"Authorization": f"Bearer {key}",
                         "Content-Type": "application/json"},
                json=payload,
            )
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Could not reach Nuance: {e}")
    if resp.status_code >= 400:
        # Surface Nuance's status + error code (never the key) so the UI can tell
        # the user what went wrong (out of credits, concurrency, etc.).
        code = ""
        try:
            body = resp.json() or {}
            code = body.get("code") or (body.get("error") or {}).get("code") or ""
        except Exception:
            code = ""
        # Pass through the statuses the UI distinguishes; collapse the rest to 502.
        passthrough = resp.status_code if resp.status_code in (401, 402, 403, 409, 429) else 502
        raise HTTPException(status_code=passthrough,
                            detail=f"nuance:{resp.status_code}:{code}")
    token = (resp.json() or {}).get("token")
    if not token:
        raise HTTPException(status_code=502, detail="Nuance returned no token")
    return {"token": token}


# ─────────────────────────── Practice log (transcripts) ──────────────────────
def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class TranscriptIn(BaseModel):
    prompt: str = ""
    transcript: str = ""
    tools_used: List[str] = Field(default_factory=list)
    camera: bool = False
    started_at: Optional[str] = None
    ended_at: Optional[str] = None
    reason: str = ""


@router.post("/transcripts")
async def save_transcript(body: TranscriptIn, user=Depends(_verify_token)):
    """Save one Live-avatar conversation to the user's practice log (no credits)."""
    uid = str((user or {}).get("uid") or "wlwai-user")
    text = (body.transcript or "").strip()
    if not text:
        raise HTTPException(status_code=422, detail="Empty transcript")
    doc = {
        "id": f"nlive-{uuid.uuid4().hex[:12]}",
        "user_id": uid,
        "prompt": (body.prompt or "")[:4000],
        "transcript": text[:40000],
        "tools_used": [str(t)[:40] for t in (body.tools_used or [])][:20],
        "camera": bool(body.camera),
        "started_at": body.started_at,
        "ended_at": body.ended_at or _now_iso(),
        "reason": (body.reason or "")[:120],
        "created_at": _now_iso(),
    }
    await nora_live_sessions.insert_one(doc)
    doc.pop("_id", None)
    return doc


@router.get("/transcripts")
async def list_transcripts(user=Depends(_verify_token)):
    """The user's saved Live conversations, newest first (practice log)."""
    uid = str((user or {}).get("uid") or "wlwai-user")
    out = []
    cursor = nora_live_sessions.find({"user_id": uid}).sort("created_at", -1).limit(50)
    async for doc in cursor:
        doc.pop("_id", None)
        out.append(doc)
    return {"sessions": out}


@router.delete("/transcripts/{tid}")
async def delete_transcript(tid: str, user=Depends(_verify_token)):
    uid = str((user or {}).get("uid") or "wlwai-user")
    res = await nora_live_sessions.delete_one({"id": tid, "user_id": uid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"ok": True}


@router.get("/usage")
async def usage(user=Depends(_verify_token)):
    """Proxy Nuance `GET /usage` so the UI can show credits/limits. No key leaked."""
    key = _api_key()
    if not key:
        raise HTTPException(status_code=503, detail="NORA_API_KEY is not configured.")
    try:
        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            resp = await client.get(
                f"{NUANCE_API}/usage",
                headers={"Authorization": f"Bearer {key}"},
            )
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Could not reach Nuance: {e}")
    if resp.status_code >= 400:
        raise HTTPException(status_code=502, detail=f"Nuance answered {resp.status_code}")
    return resp.json()
