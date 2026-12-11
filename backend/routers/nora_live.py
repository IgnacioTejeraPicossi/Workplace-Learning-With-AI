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
from typing import Any, Dict

import httpx
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from backend.routers.andres_robot import _verify_token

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
        # Surface status but not the key; 401 => key wrong/revoked.
        raise HTTPException(status_code=502,
                            detail=f"Nuance answered {resp.status_code}")
    token = (resp.json() or {}).get("token")
    if not token:
        raise HTTPException(status_code=502, detail="Nuance returned no token")
    return {"token": token}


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
