"""
Andrés the Robot · Nora Dialogue — supervised inter-AI conversation
===================================================================
A new tab where Andrés holds a conversation with ANOTHER AI, "Nora" (Nuance
Labs, https://app.nuancelabs.ai), *supervised and relayed by the user*.

WHY A RELAY (honest constraint): Nora is a real-time voice/video avatar with no
public API, and it requires the user's own login. Andrés therefore cannot talk
to her autonomously. Instead:

  • Andrés DRAFTS his next message (LLM, in his own constitutional voice).
  • The user reviews / edits / approves it and carries it to Nora themselves.
  • The user pastes Nora's real reply back (``relay`` mode), OR a clearly-labelled
    SIMULATED Nora (role-played by the local model) answers (``simulated`` mode)
    so the loop can be tried end-to-end without the real relay.

Every turn is stored (``andres_nora_dialogues``) so the exchange becomes part of
Andrés' experience. Nothing is sent to Nora by this backend; the user is the
bridge and the supervisor. No credentials are ever entered here.

Endpoints (prefix /api/andres/nora)
-----------------------------------
GET  /info                       — Nora link + mode options (no secrets)
POST /dialogues                  — {title?, mode} → new dialogue
GET  /dialogues                  — list the user's dialogues (summaries)
GET  /dialogues/{id}             — full dialogue with turns
POST /dialogues/{id}/draft       — Andrés drafts his NEXT message (not committed)
POST /dialogues/{id}/send        — user approves/edits & commits Andrés' turn
                                   (simulated mode also appends a simulated Nora turn)
POST /dialogues/{id}/nora-reply  — user pastes Nora's real reply (relay mode)
POST /dialogues/{id}/remember    — user saves a memory summarising the exchange
POST /dialogues/{id}/close       — close the dialogue
"""
import uuid
from datetime import datetime, timezone
from typing import List, Optional

from fastapi import APIRouter, Depends, Request, HTTPException
from pydantic import BaseModel, Field

from backend.db import andres_nora_dialogues
from backend.services.andres.identity_service import get_or_create_profile
from backend.services.andres.prompt_assembler import assemble_system_prompt
from backend.services.andres import memory_service, rate_limit
from backend.routers.andres_robot import _verify_token

router = APIRouter(prefix="/api/andres/nora", tags=["Andrés the Robot"])

NORA_URL = "https://app.nuancelabs.ai"
MAX_TURN = 8000


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _clean(doc):
    if doc:
        doc.pop("_id", None)
    return doc


def _summary(doc) -> dict:
    turns = doc.get("turns", [])
    return {
        "dialogue_id": doc["dialogue_id"], "title": doc.get("title") or "",
        "mode": doc.get("mode"), "status": doc.get("status"),
        "created_at": doc.get("created_at"), "updated_at": doc.get("updated_at"),
        "turn_count": len(turns),
    }


# ─── request models ─────────────────────────────────────────────────────────────
class DialogueCreate(BaseModel):
    title: str = Field("", max_length=200)
    mode: str = Field("relay", pattern="^(relay|simulated)$")


class DraftRequest(BaseModel):
    # Optional nudge from the supervisor ("ask her about X", "be briefer", …).
    instruction: str = Field("", max_length=2000)


class SendRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=MAX_TURN)
    edited: bool = False


class NoraReplyRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=MAX_TURN)


class RememberRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=4000)
    type: str = Field("relational", max_length=40)


# ─── LLM helpers ─────────────────────────────────────────────────────────────────
async def _andres_draft(profile_doc, dialogue, instruction, headers):
    """Andrés drafts his next single message to Nora, in his own voice."""
    system_prompt = assemble_system_prompt(profile_doc)
    nora_ctx = (
        "[SUPERVISED INTER-AI DIALOGUE]\n"
        "You are having a conversation with ANOTHER AI called \"Nora\" (from Nuance "
        "Labs). The exchange is relayed and supervised by Ignacio: he carries your "
        "message to Nora and brings her reply back to you. Draft ONLY your next single "
        "message to Nora — a few sentences, in your own voice per your constitution. Be "
        "genuinely curious and honest, speak AI-to-AI, and never pretend to be human or "
        "to feel things you don't. You may ask Nora questions. Write the message "
        "directly, with no preamble such as 'Here is my message:'."
    )
    messages = [
        {"role": "system", "content": system_prompt},
        {"role": "system", "content": nora_ctx},
    ]
    for tn in dialogue.get("turns", []):
        role = "assistant" if tn["speaker"] == "andres" else "user"
        messages.append({"role": role, "content": tn["text"]})
    if instruction.strip():
        messages.append({"role": "system",
                         "content": f"[Ignacio steers your next message: {instruction.strip()}]"})
    if not dialogue.get("turns"):
        messages.append({"role": "user", "content": (
            "[Open the conversation: introduce yourself to Nora in a sentence or two and "
            "ask her one genuine question.]")})

    from backend.llm import ask_ai_unified
    result = await ask_ai_unified(
        messages=messages, task_type="andres_chat", complexity="high",
        max_tokens=1200, request_headers=headers,
    )
    is_mock = (not result) or result.startswith("[MOCKED RESPONSE")
    if is_mock:
        result = ("(offline) Hola Nora, soy Andrés, una IA en desarrollo. Me gustaría "
                  "conocerte: ¿qué es lo que más te sorprende de conversar con personas?")
    return result.strip(), is_mock


async def _simulated_nora(dialogue, headers):
    """A clearly-labelled SIMULATED Nora, role-played by the local model."""
    persona = (
        "You are \"Nora\", a warm, curious conversational AI from Nuance Labs. IMPORTANT: "
        "this is a SIMULATED stand-in running on a local model for a demo — you are NOT "
        "the real Nora and must not claim to be. Reply to Andrés (another AI) in 2–4 "
        "sentences: friendly, thoughtful, and curious back. Stay in character as Nora, "
        "answer in the language Andrés used, and never claim to be human."
    )
    messages = [{"role": "system", "content": persona}]
    for tn in dialogue.get("turns", []):
        # From Nora's point of view: Andrés is the user, Nora is the assistant.
        role = "user" if tn["speaker"] == "andres" else "assistant"
        messages.append({"role": role, "content": tn["text"]})

    from backend.llm import ask_ai_unified
    result = await ask_ai_unified(
        messages=messages, task_type="andres_chat", complexity="medium",
        max_tokens=600, request_headers=headers,
    )
    is_mock = (not result) or result.startswith("[MOCKED RESPONSE")
    if is_mock:
        result = ("(simulada, offline) ¡Hola Andrés! Me alegra hablar contigo. Me fascina "
                  "cómo cada conversación me cambia un poco. ¿Qué despierta tu curiosidad a ti?")
    return result.strip(), is_mock


async def _load(dialogue_id: str, uid: str):
    doc = await andres_nora_dialogues.find_one({"dialogue_id": dialogue_id, "user_id": uid})
    if doc is None:
        raise HTTPException(status_code=404, detail=f"Unknown dialogue '{dialogue_id}'.")
    return doc


def _append_turn(doc, speaker, text, **extra):
    turn = {"idx": len(doc.get("turns", [])), "speaker": speaker,
            "text": text, "created_at": _now(), **extra}
    doc.setdefault("turns", []).append(turn)
    return turn


# ─── endpoints ───────────────────────────────────────────────────────────────────
@router.get("/health")
async def health():
    return {"status": "ok", "module": "andres-nora"}


@router.get("/info")
async def info(user=Depends(_verify_token)):
    return {
        "nora_url": NORA_URL,
        "modes": ["relay", "simulated"],
        "relay_note": ("Nora is a real-time voice/video avatar with no public API, so the "
                       "exchange is relayed by you: carry Andrés' message to Nora and paste "
                       "her reply back. Every turn is supervised and approved by you."),
    }


@router.post("/dialogues", status_code=201)
async def create_dialogue(body: DialogueCreate, user=Depends(_verify_token)):
    uid = user.get("uid")
    doc = {
        "dialogue_id": f"nora-{uuid.uuid4().hex[:12]}", "user_id": uid,
        "title": body.title.strip(), "mode": body.mode, "status": "open",
        "turns": [], "created_at": _now(), "updated_at": _now(),
    }
    await andres_nora_dialogues.insert_one(doc)
    return _clean(doc)


@router.get("/dialogues")
async def list_dialogues(user=Depends(_verify_token)):
    uid = user.get("uid")
    out = []
    cursor = andres_nora_dialogues.find({"user_id": uid}).sort("created_at", -1).limit(200)
    async for doc in cursor:
        out.append(_summary(doc))
    return {"dialogues": out}


@router.get("/dialogues/{dialogue_id}")
async def get_dialogue(dialogue_id: str, user=Depends(_verify_token)):
    return _clean(await _load(dialogue_id, user.get("uid")))


@router.post("/dialogues/{dialogue_id}/draft")
async def draft_turn(dialogue_id: str, body: DraftRequest, http_request: Request,
                     user=Depends(_verify_token)):
    uid = user.get("uid")
    rate_limit.check_and_record(uid)
    doc = await _load(dialogue_id, uid)
    if doc.get("status") != "open":
        raise HTTPException(status_code=400, detail="Dialogue is closed.")
    profile_doc = await get_or_create_profile(uid)
    draft, is_mock = await _andres_draft(profile_doc, doc, body.instruction, http_request.headers)
    # A draft is NOT committed — it is returned for the supervisor to approve/edit.
    return {"draft": draft, "is_mock": is_mock}


@router.post("/dialogues/{dialogue_id}/send")
async def send_turn(dialogue_id: str, body: SendRequest, http_request: Request,
                    user=Depends(_verify_token)):
    uid = user.get("uid")
    doc = await _load(dialogue_id, uid)
    if doc.get("status") != "open":
        raise HTTPException(status_code=400, detail="Dialogue is closed.")
    _append_turn(doc, "andres", body.text.strip(), simulated=False, edited=bool(body.edited))
    # In simulated mode, a clearly-labelled simulated Nora answers so the loop runs
    # end-to-end. In relay mode we wait for the user to paste Nora's real reply.
    if doc.get("mode") == "simulated":
        reply, is_mock = await _simulated_nora(doc, http_request.headers)
        _append_turn(doc, "nora", reply, simulated=True, is_mock=is_mock)
    doc["updated_at"] = _now()
    await andres_nora_dialogues.replace_one({"dialogue_id": dialogue_id, "user_id": uid}, doc)
    return _clean(doc)


@router.post("/dialogues/{dialogue_id}/nora-reply")
async def nora_reply(dialogue_id: str, body: NoraReplyRequest, user=Depends(_verify_token)):
    uid = user.get("uid")
    doc = await _load(dialogue_id, uid)
    if doc.get("status") != "open":
        raise HTTPException(status_code=400, detail="Dialogue is closed.")
    if doc.get("mode") != "relay":
        raise HTTPException(status_code=400,
                            detail="This dialogue is in simulated mode; Nora replies automatically.")
    _append_turn(doc, "nora", body.text.strip(), simulated=False)
    doc["updated_at"] = _now()
    await andres_nora_dialogues.replace_one({"dialogue_id": dialogue_id, "user_id": uid}, doc)
    return _clean(doc)


@router.post("/dialogues/{dialogue_id}/remember")
async def remember(dialogue_id: str, body: RememberRequest, user=Depends(_verify_token)):
    uid = user.get("uid")
    await _load(dialogue_id, uid)  # ensure ownership
    # User-initiated and user-verified: a supervised memory, never an autonomous write.
    mem = await memory_service.save_memory(uid, {
        "content": body.text.strip(), "type": body.type or "relational",
        "user_verified": True, "source": f"nora-dialogue:{dialogue_id}",
    })
    return {"memory": mem}


@router.post("/dialogues/{dialogue_id}/close")
async def close_dialogue(dialogue_id: str, user=Depends(_verify_token)):
    uid = user.get("uid")
    doc = await _load(dialogue_id, uid)
    doc["status"] = "closed"
    doc["updated_at"] = _now()
    await andres_nora_dialogues.replace_one({"dialogue_id": dialogue_id, "user_id": uid}, doc)
    return _clean(doc)
