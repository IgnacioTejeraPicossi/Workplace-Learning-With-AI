"""
Tavus Multilingual — server-side proxy for the Tavus CVI (Conversational Video
Interface) real-time avatar API. Second bot of the "AI Bots" hub, below Nora AI.

WHY this bot: Nora (Nuance Labs) is English-only. Tavus CVI supports many spoken
languages — verified against Tavus' docs that **Norwegian (`no`), Spanish (`es`)
and English (`en`)** are all in the supported list — so this bot can understand
and reply by voice in all three.

Architecture (mirrors backend/routers/nora_live.py):
  • Your page (browser) — joins the live avatar room over WebRTC (Daily SDK),
    using only the short-lived `conversation_url` we return.
  • Your server (THIS)  — holds the secret `TAVUS_API_KEY`, creates/ends the
    conversation via Tavus REST. The key NEVER reaches the browser.
  • Tavus                — runs the avatar (face) + persona (PAL) + realtime media.

Grounded against Tavus docs (verified Dec 2026):
  • Create:  POST https://tavusapi.com/v2/conversations     (header x-api-key)
             body: {face_id | pal_id, conversational_context, custom_greeting,
                    properties:{languages:[...], max_call_duration, ...}}
             → {conversation_id, conversation_url (tavus.daily.co/…),
                room_url (maker.tavus.io/room/…), status}
  • End:     POST https://tavusapi.com/v2/conversations/{id}/end   (no body)
  • A `face_id` is REQUIRED (or a PAL with a default face). Documented stock face:
    "Joyce" = r4b03c679d42 — used as the default so a new account can start.
  • Languages: properties.languages (first entry opens the conversation). The old
    properties.language is deprecated.

SCOPE / SAFETY:
  • Demo / test content only — short calls (the free tier includes only ~20–25
    conversational minutes). The default auto-cap keeps a forgotten call cheap.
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
from backend.db import tavus_sessions

router = APIRouter(prefix="/api/tavus", tags=["AI Bots"])

TAVUS_API = os.getenv("TAVUS_API_BASE", "https://tavusapi.com")
PORTAL_URL = "https://maker.tavus.io"
# Where the user actually creates the key (Tavus "PAL Maker" → API Keys).
API_KEYS_URL = "https://maker.tavus.io/dev/api-keys"
DOCS_URL = "https://docs.tavus.io/sections/conversational-video-interface/cvi-overview"
# Documented stock face ("Joyce") so a fresh account can start without first
# creating a custom replica. Override with TAVUS_FACE_ID; a custom persona that
# owns the prompt/voice goes in TAVUS_PAL_ID.
DEFAULT_FACE_ID = "r4b03c679d42"
# Languages we expose in the UI picker (all three verified supported by Tavus).
SUPPORTED_LANGS = ["no", "es", "en"]
_TIMEOUT = httpx.Timeout(20.0)


def _api_key() -> str:
    """The secret Tavus key. Server-side only; never returned to a client."""
    return (os.getenv("TAVUS_API_KEY") or "").strip()


def _face_id() -> str:
    return (os.getenv("TAVUS_FACE_ID") or DEFAULT_FACE_ID).strip()


def _pal_id() -> str:
    return (os.getenv("TAVUS_PAL_ID") or "").strip()


class ConversationRequest(BaseModel):
    # First language opens the conversation; Tavus 400s if a code is unsupported.
    languages: List[str] = Field(default_factory=lambda: ["en"])
    # Optional steering (used when no custom PAL is configured). Tavus field names.
    context: str = Field("", max_length=4000)
    greeting: str = Field("", max_length=600)
    name: str = Field("", max_length=200)
    # Auto-end cap (seconds) so a forgotten call can't drain the free minutes.
    max_seconds: int = Field(180, ge=30, le=1800)


@router.get("/health")
async def health():
    return {"status": "ok", "module": "tavus_bot"}


@router.get("/config")
async def config(user=Depends(_verify_token)):
    """Non-secret config for the UI: whether a key is set + useful links. No key."""
    return {
        "configured": bool(_api_key()),
        "has_pal": bool(_pal_id()),
        "face_id": _face_id(),            # not secret (a stock/replica id)
        "languages": SUPPORTED_LANGS,
        "api_base": TAVUS_API,
        "portal_url": PORTAL_URL,
        "api_keys_url": API_KEYS_URL,
        "docs_url": DOCS_URL,
        "sdk": "@daily-co/daily-js",
        "note": "Demo/test content only — the free tier includes only ~20–25 "
                "conversational minutes, so keep calls short.",
    }


def _sanitize_langs(langs: List[str]) -> List[str]:
    out: List[str] = []
    for code in (langs or []):
        c = str(code or "").strip().lower()[:8]
        if c and c not in out:
            out.append(c)
        if len(out) >= 10:
            break
    return out or ["en"]


@router.post("/conversation", status_code=201)
async def create_conversation(body: ConversationRequest, user=Depends(_verify_token)):
    """Create a live Tavus CVI conversation and return the room to join.

    The browser calls this; we call Tavus with the secret key and return only the
    non-secret conversation URLs. 503 when the key isn't configured so the UI can
    show a clear message.
    """
    key = _api_key()
    if not key:
        raise HTTPException(
            status_code=503,
            detail="TAVUS_API_KEY is not configured on the server. Create a key at "
                   f"{API_KEYS_URL} and set TAVUS_API_KEY (never commit it).",
        )
    properties: Dict[str, Any] = {
        "languages": _sanitize_langs(body.languages),
        "max_call_duration": int(body.max_seconds),
        # Timers + credits start at CREATION (the face waits in the room), so if
        # nobody joins, end it soon to stop billing — not the 300s default.
        "participant_absent_timeout": 120,
        "enable_recording": False,        # demo scope — don't retain media
        "enable_closed_captions": True,
    }
    payload: Dict[str, Any] = {"properties": properties}
    # A PAL (persona) wins if configured; otherwise fall back to a stock face plus
    # inline steering so a fresh account can still converse.
    pal = _pal_id()
    if pal:
        payload["pal_id"] = pal
    else:
        payload["face_id"] = _face_id()
    if body.context.strip():
        payload["conversational_context"] = body.context.strip()
    if body.greeting.strip():
        payload["custom_greeting"] = body.greeting.strip()
    if body.name.strip():
        payload["conversation_name"] = body.name.strip()

    try:
        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            resp = await client.post(
                f"{TAVUS_API}/v2/conversations",
                headers={"x-api-key": key, "Content-Type": "application/json"},
                json=payload,
            )
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Could not reach Tavus: {e}")
    if resp.status_code >= 400:
        # Surface Tavus' own message (never the key) so the UI can tell the user
        # what to fix (e.g. "a face_id or pal_id is required", out of minutes).
        msg = ""
        try:
            data = resp.json() or {}
            msg = data.get("error") or data.get("message") or ""
        except Exception:
            msg = ""
        passthrough = resp.status_code if resp.status_code in (400, 401, 402, 403, 429) else 502
        raise HTTPException(status_code=passthrough, detail=f"tavus:{resp.status_code}:{msg}")
    data = resp.json() or {}
    url = data.get("conversation_url")
    if not url:
        raise HTTPException(status_code=502, detail="Tavus returned no conversation_url")
    return {
        "conversation_id": data.get("conversation_id"),
        "conversation_url": url,
        "room_url": data.get("room_url"),
        "status": data.get("status"),
    }


@router.post("/conversation/{conversation_id}/end")
async def end_conversation(conversation_id: str, user=Depends(_verify_token)):
    """End a conversation so billing minutes stop when the user hangs up.

    Non-fatal best-effort: a failure here shouldn't block the UI from tearing down
    the call (the server-side max_call_duration also caps it).
    """
    key = _api_key()
    if not key:
        raise HTTPException(status_code=503, detail="TAVUS_API_KEY is not configured.")
    cid = (conversation_id or "").strip()
    if not cid:
        raise HTTPException(status_code=400, detail="Missing conversation_id")
    try:
        async with httpx.AsyncClient(timeout=_TIMEOUT) as client:
            resp = await client.post(
                f"{TAVUS_API}/v2/conversations/{cid}/end",
                headers={"x-api-key": key},
            )
    except httpx.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Could not reach Tavus: {e}")
    if resp.status_code >= 400:
        raise HTTPException(status_code=502, detail=f"Tavus answered {resp.status_code}")
    return {"ok": True}


# ─────────────────────────── Practice log (session metadata) ──────────────────
def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


class SessionLogIn(BaseModel):
    """Metadata only — NO audio/video/transcript is stored (demo scope)."""
    conversation_id: str = Field("", max_length=120)
    languages: List[str] = Field(default_factory=list)
    persona: str = Field("", max_length=120)      # the face/PAL label used
    started_at: Optional[str] = None
    ended_at: Optional[str] = None
    reason: str = Field("", max_length=120)


@router.post("/sessions")
async def save_session(body: SessionLogIn, user=Depends(_verify_token)):
    """Save one Tavus conversation to the user's practice log (no credits, no media)."""
    uid = str((user or {}).get("uid") or "wlwai-user")
    doc = {
        "id": f"tlive-{uuid.uuid4().hex[:12]}",
        "user_id": uid,
        "conversation_id": (body.conversation_id or "")[:120],
        "languages": [str(c)[:8] for c in (body.languages or [])][:10],
        "persona": (body.persona or "")[:120],
        "started_at": body.started_at,
        "ended_at": body.ended_at or _now_iso(),
        "reason": (body.reason or "")[:120],
        "created_at": _now_iso(),
    }
    await tavus_sessions.insert_one(doc)
    doc.pop("_id", None)
    return doc


@router.get("/sessions")
async def list_sessions(user=Depends(_verify_token)):
    """The user's saved Tavus conversations, newest first."""
    uid = str((user or {}).get("uid") or "wlwai-user")
    out = []
    cursor = tavus_sessions.find({"user_id": uid}).sort("created_at", -1).limit(50)
    async for doc in cursor:
        doc.pop("_id", None)
        out.append(doc)
    return {"sessions": out}


@router.delete("/sessions/{sid}")
async def delete_session(sid: str, user=Depends(_verify_token)):
    uid = str((user or {}).get("uid") or "wlwai-user")
    res = await tavus_sessions.delete_one({"id": sid, "user_id": uid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"ok": True}
