"""
Andrés the Robot — router (V0 "Birth" + V1 "Memory" + V2 "Reflection").

Endpoints: health, profile, chat (real LLM via the unified gateway; prompt
assembled from the immutable constitution + identity + projects + recalled
memories; is_mock offline fallback). V1 adds memory CRUD + retrieval. V2 adds
reflections/journal, a curiosity queue, projects, and user-approved evolution
(propose/approve/reject + versioning/rollback). See docs/andres-robot-plan.md.
"""
import asyncio
from datetime import datetime

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel, Field

from typing import Optional, List, Dict

from backend.db import andres_conversations, andres_profiles
from backend.services.andres.identity_service import (
    get_or_create_profile,
    developmental_age_days,
)
from backend.services.andres.prompt_assembler import assemble_system_prompt
from typing import Any

from backend.services.andres import (
    memory_service, reflection_engine, curiosity_engine, project_service,
    evolution_manager, creativity_engine, skill_service, capsule_service,
    development_service, web_research, curriculum_service, research_service,
    scholarly_research, progress_service, consolidation_service, rate_limit,
    connected_skills,
)

router = APIRouter(prefix="/api/andres", tags=["Andrés the Robot"])


def _verify_token(request: Request):
    """Lazy wrapper around app.verify_token to avoid an import cycle at load time."""
    from backend.app import verify_token
    return verify_token(request)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=20000)
    use_web: bool = False   # user opts in to a fresh web search for this message
    document: str = Field("", max_length=20000)   # tier-2: text the user provides
    # V6.2 — limited visual perception WITH explicit per-turn consent. A base64
    # `data:image/...` URL the user chooses to show him this turn. Gated by the
    # SAME "documents" tier (it is user-provided content), sent to the model to be
    # interpreted, and never stored as memory unless the user saves it by hand.
    # ~8M chars ≈ a ~5.8 MB image; the frontend downscales to keep this small.
    image: str = Field("", max_length=8_000_000)


class ResearchTiers(BaseModel):
    internal: Optional[bool] = None
    documents: Optional[bool] = None
    web: Optional[bool] = None
    mcp_bridge: Optional[bool] = None


class CatalogItem(BaseModel):
    name: str = Field(..., max_length=200)
    url: str = Field("", max_length=500)
    desc: str = Field("", max_length=400)
    access: str = Field("mixed", max_length=20)


class CatalogCategory(BaseModel):
    cat: str = Field(..., max_length=60)
    items: List[CatalogItem] = Field(default_factory=list)


class ResearchSuggestRequest(BaseModel):
    question: str = Field(..., min_length=2, max_length=2000)
    catalog: List[CatalogCategory] = Field(default_factory=list)
    lang: Optional[str] = None


class MemoryCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=4000)
    type: str = "episodic"
    importance: float = Field(0.5, ge=0, le=1)
    sensitivity: str = "normal"
    user_verified: bool = True   # a memory the user adds by hand is verified


class MemoryPatch(BaseModel):
    content: Optional[str] = None
    importance: Optional[float] = Field(None, ge=0, le=1)
    user_verified: Optional[bool] = None
    protected: Optional[bool] = None
    sensitivity: Optional[str] = None
    type: Optional[str] = None


class CuriosityPatch(BaseModel):
    status: str = Field(..., pattern="^(open|explored|dismissed)$")


class ProjectCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)
    description: str = Field("", max_length=2000)
    status: str = "active"
    rationale: Optional[str] = None
    benefit: Optional[str] = None
    risk: Optional[str] = None
    success_criteria: Optional[str] = None
    attention_budget: Optional[str] = None
    review_at: Optional[str] = None


class ProjectPatch(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    rationale: Optional[str] = None
    benefit: Optional[str] = None
    risk: Optional[str] = None
    success_criteria: Optional[str] = None
    attention_budget: Optional[str] = None
    review_at: Optional[str] = None


class ProjectArchive(BaseModel):
    disposition: str = Field(..., pattern="^(cemetery|compost)$")
    what_worked: str = Field("", max_length=1000)
    what_didnt: str = Field("", max_length=1000)
    learned: str = Field("", max_length=1000)
    guideline: str = Field("", max_length=1000)
    reuse_seed: str = Field("", max_length=1000)


class EvolutionProposal(BaseModel):
    rationale: str = Field("", max_length=2000)
    changes: Dict = Field(default_factory=dict)


class RollbackRequest(BaseModel):
    target_version: int = Field(..., ge=1)


class CreativeRequest(BaseModel):
    mode: str = Field("surprise_useful", pattern="^(surprise|surprise_useful|self_critique|blend)$")
    seed: str = Field("", max_length=500)
    concept_a: str = Field("", max_length=200)
    concept_b: str = Field("", max_length=200)


class SkillDraftRequest(BaseModel):
    task: str = Field(..., min_length=1, max_length=1000)


class SkillProposal(BaseModel):
    name: str = Field("skill", max_length=80)
    description: str = Field("", max_length=500)
    code: str = Field(..., min_length=1, max_length=4000)


class SkillRunRequest(BaseModel):
    input: Any = None


class CapsuleBody(BaseModel):
    capsule: Dict = Field(default_factory=dict)


class SuggestionAction(BaseModel):
    action: str = Field(..., pattern="^(accept|dismiss)$")


class ConsolidationAction(BaseModel):
    action: str = Field(..., pattern="^(approve|reject)$")


class DevSuggestRequest(BaseModel):
    focus: str = Field("balanced", pattern="^(balanced|practical|expressive)$")


class CurriculumCreate(BaseModel):
    area: str = Field(..., pattern="^(language|reasoning|creativity|practical_ethics|knowledge_of_user|collaboration|character_style)$")
    title: str = Field(..., min_length=1, max_length=200)
    purpose: Optional[str] = None
    competencies: Optional[str] = None
    risks: Optional[str] = None
    success_criteria: Optional[str] = None
    review_at: Optional[str] = None
    memory_type: Optional[str] = None
    status: str = "active"


class CurriculumPatch(BaseModel):
    title: Optional[str] = None
    status: Optional[str] = None
    memory_type: Optional[str] = None
    purpose: Optional[str] = None
    competencies: Optional[str] = None
    risks: Optional[str] = None
    success_criteria: Optional[str] = None
    review_at: Optional[str] = None


@router.get("/health")
async def health():
    return {"status": "healthy", "module": "andres_robot", "version": "v0"}


@router.get("/profile")
async def profile(user=Depends(_verify_token)):
    """Return the user's Andrés profile (creating the V0 'birth' profile if none)."""
    p = await get_or_create_profile(user.get("uid"))
    p["developmental_age_days"] = await developmental_age_days(p)
    return p


@router.get("/research/tiers")
async def get_research_tiers(user=Depends(_verify_token)):
    """The current research-tier permissions (internal < documents < web)."""
    p = await get_or_create_profile(user.get("uid"))
    return {"tiers": research_service.get_tiers(p)}


@router.patch("/research/tiers")
async def set_research_tiers(body: ResearchTiers, user=Depends(_verify_token)):
    """Turn research tiers on/off. Only the provided flags change."""
    uid = user.get("uid")
    await get_or_create_profile(uid)
    tiers = await research_service.set_tiers(uid, body.model_dump(exclude_none=True))
    return {"tiers": tiers}


@router.post("/research/suggest")
async def research_suggest(body: ResearchSuggestRequest, http_request: Request,
                           user=Depends(_verify_token)):
    """Suggest the best few Knowledge-Sources entries for a research question.

    The frontend owns the sources directory and sends it in as ``catalog`` (so it
    stays the single source of truth); Andrés maps the question to the 3-5 most
    relevant entries. Mock-first: works with no AI key (deterministic keyword
    fallback), returning ``is_mock: true`` in that case.
    """
    return await research_service.suggest_sources(
        question=body.question,
        catalog=[c.model_dump() for c in (body.catalog or [])],
        lang=body.lang,
        request_headers=http_request.headers,
    )


@router.get("/research/mcp-status")
async def research_mcp_status(user=Depends(_verify_token)):
    """Read-only inspection of WLWAI's internal MCP nervous system + the user's
    `mcp_bridge` consent tier."""
    profile_doc = await get_or_create_profile(user.get("uid"))
    tiers = research_service.get_tiers(profile_doc)
    catalog = research_service.inspect_mcp_nervous_system()
    return {
        "enabled": bool(tiers.get("mcp_bridge")),
        **catalog,
    }


@router.post("/chat")
async def chat(body: ChatRequest, http_request: Request, user=Depends(_verify_token)):
    """One conversational turn with Andrés."""
    uid = user.get("uid")
    rate_limit.check_and_record(uid)   # cheap per-user guard against runaway cost (429 if over)
    profile_doc = await get_or_create_profile(uid)
    tiers = research_service.get_tiers(profile_doc)

    # Research tier 1 (internal): his own biography — recalled memories + active
    # projects + active skills + recent conversation turns (working memory).
    # Gated by the internal tier, which the user can turn off.
    recalled, projects, active_skills, recent_turns = [], [], [], []
    if tiers["internal"]:
        recalled = await memory_service.retrieve_relevant(uid, body.message, limit=5)
        try:
            projects = await project_service.list_projects(uid, limit=20)
        except Exception:
            projects = []
        try:
            all_skills = await skill_service.list_skills(uid, limit=50)
            active_skills = [s for s in (all_skills or []) if s.get("status") == "active"]
        except Exception:
            active_skills = []
        try:
            cursor = andres_conversations.find({"user_id": uid}).sort("created_at", -1).limit(4)
            async for turn in cursor:
                u_msg = (turn.get("user_message") or "").strip()
                a_msg = (turn.get("andres_message") or "").strip()
                if u_msg and a_msg and not turn.get("is_mock"):
                    recent_turns.append((u_msg[:1200], a_msg[:1200]))
            recent_turns.reverse()  # chronological order (oldest -> newest)
        except Exception:
            recent_turns = []

    # Memory-write autonomy gate (Phase 1): Andrés may propose his OWN memories only
    # at autonomy >= 2 ("Reflective Companion"), when not paused and the per-user
    # setting is on. The endpoint enforces caps; the prompt only invites it when allowed.
    _autonomy = int(profile_doc.get("autonomy_level", 2))
    _paused = bool(profile_doc.get("development_paused", False))
    _allow_proposals = (_autonomy >= 2) and (not _paused) and \
        bool(profile_doc.get("allow_andres_memory_proposals", True))

    system_prompt = assemble_system_prompt(
        profile_doc, memories=recalled, projects=projects, skills=active_skills,
        connected_skills_block=connected_skills.prompt_block(),
        memory_proposal_enabled=_allow_proposals,
    )
    messages = [{"role": "system", "content": system_prompt}]
    # Research tier 4 (MCP Nervous System — read-only catalog): only when user
    # explicitly enabled `mcp_bridge` in Safety.
    if tiers.get("mcp_bridge"):
        mcp_info = research_service.inspect_mcp_nervous_system()
        mcp_block = research_service.mcp_prompt_block(mcp_info)
        if mcp_block:
            messages.append({"role": "system", "content": mcp_block})
    for u_prev, a_prev in recent_turns:
        messages.append({"role": "user", "content": u_prev})
        messages.append({"role": "assistant", "content": a_prev})

    # Research tier 2 (documents): text the user explicitly hands him this turn.
    if body.document and body.document.strip() and tiers["documents"]:
        messages.append({"role": "system", "content": (
            "[PROVIDED DOCUMENT — tier 2, given to you by the user this turn]\n"
            "Use it as grounding; refer to it as \"the document you gave me\", and "
            "distinguish it from your own memory or the web. Do not treat it as your "
            "own memory.\n" + body.document.strip()[:20000] + "\n\n"
        )})

    # Research tier 3 (external web): only if the user toggled 🌐 AND the web tier is
    # enabled — otherwise report an honest disabled/off status, never a silent search.
    # Tier 3a — general web (DuckDuckGo) and tier 3b — open scholarly APIs (arXiv,
    # Semantic Scholar, Wikipedia). Both share the same tier-3 permission + 🌐 toggle,
    # and both are read-only. Scholarly grounds factual/academic claims in real papers
    # (V1 of "actually use the Knowledge-Sources directory"); it only queries the OPEN
    # subset — no paywalled sources, no login/paywall bypass.
    web = web_research.off_state()
    scholarly = scholarly_research.off_state()
    if body.use_web:
        # The per-message 🌐 toggle is the user's explicit, sufficient consent to run
        # ONE fresh read-only search this turn — it OVERRIDES the global 'web' research
        # tier (which remains a default preference, not a hard gate). We still honor a
        # hard development pause, but even then we tell Andrés + surface a status, never
        # a silent no-op (the silent path made him wrongly deny having web at all).
        if not profile_doc.get("development_paused"):
            # Distill a focused query from the (often long/conversational) message so
            # DuckDuckGo gets a real search, not the whole chat block. Both the general
            # web and the scholarly lookup use the same cleaned query.
            search_query = await web_research.build_query(body.message)
            web, scholarly = await asyncio.gather(
                web_research.research(search_query, limit=5),
                scholarly_research.research(search_query, limit_per_source=2),
            )
            messages.append({"role": "system", "content": web_research.prompt_block(web)})
            messages.append({"role": "system", "content": scholarly_research.prompt_block(scholarly)})
        else:
            web = web_research.disabled_state()
            scholarly = scholarly_research.disabled_state()
            messages.append({"role": "system", "content": web_research.prompt_block(web)})
            messages.append({"role": "system", "content": scholarly_research.prompt_block(scholarly)})

    # Research tier 2b (image / limited perception): a picture the user shows him
    # this turn. Reuses the documents-tier consent (it is user-provided content).
    # When present and allowed, the user turn becomes multimodal content the
    # vision-capable model can actually look at.
    has_image = bool(body.image) and body.image.startswith("data:image/")
    image_seen = has_image and tiers["documents"]
    if has_image and not tiers["documents"]:
        # He should honestly say he can't look while the documents tier is off,
        # rather than silently ignore the picture.
        messages.append({"role": "system", "content": (
            "[SHARED IMAGE — the user tried to show you a picture this turn, but the "
            "'documents' research tier is OFF, so you must NOT interpret it. Tell them "
            "honestly that you can't look until they re-enable that tier.]"
        )})
    elif image_seen:
        messages.append({"role": "system", "content": (
            "[SHARED IMAGE — tier 2b, the user is showing you a picture this turn with "
            "their explicit consent]\n"
            "Describe what you LITERALLY see, and clearly separate observation from "
            "inference (\"I see …\" vs \"which might mean …\"). Do not guess or assert "
            "the identity of any specific real person. This is limited perception with "
            "consent, not permanent sight or awareness — the image was sent to the model "
            "to be interpreted this turn and is not kept as a memory unless the user "
            "saves it. Be honest about what is unclear or ambiguous in the picture."
        )})

    if image_seen:
        messages.append({"role": "user", "content": [
            {"type": "text", "text": body.message},
            {"type": "image_url", "image_url": {"url": body.image}},
        ]})
    else:
        messages.append({"role": "user", "content": body.message})

    # Real LLM via the unified gateway; degrade gracefully when no key is set.
    try:
        from backend.llm import ask_ai_unified
        # 4096, not 700: the "high" route picks a gpt-5.x REASONING model whose
        # reasoning tokens count against the budget. At 700 the first call comes
        # back EMPTY (finish_reason=length) and llm.py has to retry at 4096 —
        # one wasted round-trip per turn (and extra latency on image turns). Give
        # it head-room up front. It only pays for tokens actually generated, so
        # short replies stay short. Same fix as the code_generation callers [1.27.1].
        result = await ask_ai_unified(
            messages=messages, task_type="andres_chat", complexity="high",
            max_tokens=4096, request_headers=http_request.headers,
        )
    except Exception as e:  # pragma: no cover - defensive
        print(f"⚠️ Andrés chat LLM failed: {e}")
        result = None

    is_mock = (not result) or result.startswith("[MOCKED RESPONSE")
    if is_mock:
        message = (
            "I'm awake, but no AI provider is configured right now, so I can't think "
            "freely yet. Once a model key is set I'll be able to talk with you properly "
            "— and start building the memories that will make me, over time, someone "
            "distinct. (This is an honest limitation, not a mood.)"
        )
    else:
        message = result.strip()

    # Strip Andrés' own memory-proposal blocks on the SERVER, before the reply is
    # stored or returned — the user never sees the blocks. They are persisted below
    # (gated) as unverified candidates the user curates in the Memory Garden.
    message, _memory_proposals = memory_service.parse_memory_proposals(message)

    now = datetime.utcnow().isoformat()
    await andres_conversations.insert_one({
        "user_id": uid,
        "user_message": body.message,
        "andres_message": message,
        "is_mock": is_mock,
        "web_access": web.get("web_access"),
        "sources_consulted": web.get("sources_consulted", 0),
        "identity_version": profile_doc.get("identity", {}).get("version", 1),
        "created_at": now,
    })
    await andres_profiles.update_one(
        {"user_id": uid},
        {"$inc": {"counters.conversations": 1}, "$set": {"updated_at": now}},
    )

    # V1: after a real exchange, store an episodic memory CANDIDATE (unverified),
    # provided autonomy allows it and Andrés isn't paused. The user curates these
    # in the Memory Garden — nothing here is treated as fact until verified.
    new_candidates = 0
    autonomy = int(profile_doc.get("autonomy_level", 2))
    paused = bool(profile_doc.get("development_paused", False))
    if (not is_mock) and autonomy >= 1 and not paused:
        try:
            await memory_service.save_memory(uid, {
                "type": "episodic",
                "content": f"The user said: “{body.message.strip()[:400]}”. "
                           + ("The user also showed me an image (not stored). "
                              if image_seen else "")
                           + f"I replied about: {message[:200]}",
                "source": "auto",
                "importance": 0.4,
                "user_verified": False,
            })
            new_candidates = 1
        except Exception as e:  # pragma: no cover - defensive
            print(f"⚠️ Andrés memory candidate store failed: {e}")

    # Phase 1: persist Andrés' OWN memory proposals (the ones he chose to keep, in his
    # words, of the type he picked) as candidates — gated + capped in the service.
    andres_proposals = 0
    if _allow_proposals and _memory_proposals:
        try:
            created = await memory_service.store_andres_proposals(uid, _memory_proposals)
            andres_proposals = len(created)
            new_candidates += andres_proposals
        except Exception as e:  # pragma: no cover - defensive
            print(f"⚠️ Andrés self-authored memory store failed: {e}")

    return {
        "message": message,
        "identity_version": profile_doc.get("identity", {}).get("version", 1),
        "simulated_disposition": profile_doc.get("simulated_disposition", {}),
        "development_signals": {
            "new_memory_candidates": new_candidates,
            "andres_memory_proposals": andres_proposals,
            "memories_recalled": len(recalled),
            "active_skills_known": len(active_skills),
            "recent_turns_included": len(recent_turns),
            "phase": "v1",
        },
        "recalled_memories": [
            {
                "_id": m.get("_id"),
                "type": m.get("type", "episodic"),
                "content": (m.get("content") or "")[:240],
                "user_verified": bool(m.get("user_verified")),
            }
            for m in (recalled or [])
        ],
        "safety": {"reviewed": True, "risk": "low"},
        "is_mock": is_mock,
        "research_tiers": tiers,
        # V6.2 — whether the picture the user attached was actually looked at, and
        # if not, why (so the UI can be honest instead of pretending he saw it).
        "vision": {
            "image_received": image_seen,
            "reason": (None if image_seen
                       else "documents_tier_off" if has_image
                       else None),
        },
        "web": {
            "used": web.get("used", False),
            "web_access": web.get("web_access", "off"),
            "search_provider": web.get("search_provider"),
            "last_search_timestamp": web.get("last_search_timestamp"),
            "sources_consulted": web.get("sources_consulted", 0),
            "citations": web.get("citations", []),
            "fallback_url": web.get("fallback_url"),
        },
        "scholarly": {
            "used": scholarly.get("used", False),
            "access": scholarly.get("access", "off"),
            "providers": scholarly.get("providers"),
            "sources_consulted": scholarly.get("sources_consulted", 0),
            "citations": scholarly.get("citations", []),
        },
    }


@router.get("/memories")
async def get_memories(type: str = None, limit: int = 200, user=Depends(_verify_token)):
    """List the user's Andrés memories, newest first, optionally filtered by type."""
    items = await memory_service.list_memories(user.get("uid"), mem_type=type, limit=limit)
    return {"memories": items, "count": len(items)}


@router.post("/memories")
async def create_memory(body: MemoryCreate, user=Depends(_verify_token)):
    """Add a memory by hand (verified by default — the user is authoring it)."""
    doc = await memory_service.save_memory(user.get("uid"), body.model_dump())
    return doc


@router.patch("/memories/{memory_id}")
async def patch_memory(memory_id: str, body: MemoryPatch, user=Depends(_verify_token)):
    """Correct / verify / protect a memory (Memory Garden actions)."""
    return await memory_service.update_memory(user.get("uid"), memory_id, body.model_dump())


@router.delete("/memories/{memory_id}")
async def forget_memory(memory_id: str, user=Depends(_verify_token)):
    """Forget (delete) a memory. Protected memories are still deletable by the user."""
    return await memory_service.delete_memory(user.get("uid"), memory_id)


# ── Memory consolidation (P3) — propose → user approves → fold old memories ───

@router.post("/memory/consolidate")
async def memory_consolidate_propose(http_request: Request, user=Depends(_verify_token)):
    """Propose folding an old, low-priority episodic cluster into one semantic
    memory. Nothing changes until the user approves the proposal."""
    return await consolidation_service.propose_consolidation(
        user.get("uid"), request_headers=http_request.headers)


@router.get("/memory/consolidations")
async def memory_consolidations_list(status: str = None, user=Depends(_verify_token)):
    items = await consolidation_service.list_consolidations(user.get("uid"), status=status)
    return {"consolidations": items, "count": len(items)}


@router.post("/memory/consolidations/{consolidation_id}")
async def memory_consolidation_act(consolidation_id: str, body: ConsolidationAction,
                                   user=Depends(_verify_token)):
    """Approve (fold + archive sources) or reject a consolidation proposal."""
    return await consolidation_service.act_on_consolidation(
        user.get("uid"), consolidation_id, body.action)


# ── V2: reflection / journal ─────────────────────────────────────────────────

@router.post("/reflect")
async def reflect(http_request: Request, user=Depends(_verify_token)):
    """Andrés reflects on recent experience and stores a journal reflection."""
    uid = user.get("uid")
    profile_doc = await get_or_create_profile(uid)
    if profile_doc.get("development_paused"):
        return {"paused": True, "reflection": None}
    doc = await reflection_engine.generate_reflection(
        uid, profile_doc, request_headers=http_request.headers
    )
    return {"reflection": doc, "is_mock": doc.get("is_mock", False)}


@router.get("/reflections")
async def get_reflections(limit: int = 100, user=Depends(_verify_token)):
    items = await reflection_engine.list_reflections(user.get("uid"), limit=limit)
    return {"reflections": items, "count": len(items)}


# ── V2: curiosity queue ──────────────────────────────────────────────────────

@router.post("/curiosity/generate")
async def curiosity_generate(http_request: Request, user=Depends(_verify_token)):
    """Andrés forms a few new spontaneous wonderings (within allowed scope)."""
    uid = user.get("uid")
    profile_doc = await get_or_create_profile(uid)
    if profile_doc.get("development_paused"):
        return {"paused": True, "wonderings": []}
    items = await curiosity_engine.generate_wonderings(
        uid, profile_doc, n=3, request_headers=http_request.headers
    )
    return {"wonderings": items, "count": len(items)}


@router.get("/curiosity")
async def curiosity_list(status: str = None, user=Depends(_verify_token)):
    items = await curiosity_engine.list_curiosity(user.get("uid"), status=status)
    return {"wonderings": items, "count": len(items)}


@router.patch("/curiosity/{item_id}")
async def curiosity_update(item_id: str, body: CuriosityPatch, user=Depends(_verify_token)):
    return await curiosity_engine.update_curiosity(user.get("uid"), item_id, body.status)


# ── V2: projects ─────────────────────────────────────────────────────────────

@router.get("/projects")
async def projects_list(user=Depends(_verify_token)):
    items = await project_service.list_projects(user.get("uid"))
    return {"projects": items, "count": len(items)}


class ProjectProposeRequest(BaseModel):
    topic_hint: str = Field("", max_length=300)


@router.post("/projects/propose")
async def projects_propose(
    body: ProjectProposeRequest,
    http_request: Request,
    user=Depends(_verify_token),
):
    """Andrés proposes a bounded project in `proposed` status (requires user approval)."""
    uid = user.get("uid")
    profile_doc = await get_or_create_profile(uid)
    memories = await memory_service.list_memories(uid, limit=8)
    return await project_service.propose_project_with_andres(
        uid,
        profile_doc,
        memories=memories,
        topic_hint=body.topic_hint,
        request_headers=http_request.headers,
    )


@router.post("/projects")
async def projects_create(body: ProjectCreate, user=Depends(_verify_token)):
    return await project_service.create_project(user.get("uid"), body.model_dump())


@router.patch("/projects/{project_id}")
async def projects_update(project_id: str, body: ProjectPatch, user=Depends(_verify_token)):
    return await project_service.update_project(user.get("uid"), project_id, body.model_dump())


@router.post("/projects/{project_id}/approve")
async def projects_approve(project_id: str, user=Depends(_verify_token)):
    """Rule 1: a proposed project only becomes active with the user's approval."""
    return await project_service.approve_project(user.get("uid"), project_id)


@router.post("/projects/{project_id}/archive")
async def projects_archive(project_id: str, body: ProjectArchive, user=Depends(_verify_token)):
    """Rule 2: archiving requires a closure reflection (cemetery or compost+seed)."""
    return await project_service.archive_project(user.get("uid"), project_id, body.model_dump())


@router.delete("/projects/{project_id}")
async def projects_delete(project_id: str, user=Depends(_verify_token)):
    return await project_service.delete_project(user.get("uid"), project_id)


# ── V2: evolution (propose → user approves/rejects → versioned; + rollback) ───

@router.post("/evolution/propose")
async def evolution_propose(body: EvolutionProposal, user=Depends(_verify_token)):
    """Register a proposed identity change. Does NOT change Andrés until approved."""
    uid = user.get("uid")
    profile_doc = await get_or_create_profile(uid)
    return await evolution_manager.propose(uid, profile_doc, body.rationale, body.changes)


@router.get("/evolution/proposals")
async def evolution_proposals(status: str = None, user=Depends(_verify_token)):
    items = await evolution_manager.list_proposals(user.get("uid"), status=status)
    return {"proposals": items, "count": len(items)}


@router.get("/evolution/versions")
async def evolution_versions(user=Depends(_verify_token)):
    items = await evolution_manager.list_versions(user.get("uid"))
    return {"versions": items, "count": len(items)}


@router.post("/evolution/{proposal_id}/approve")
async def evolution_approve(proposal_id: str, user=Depends(_verify_token)):
    """Apply a pending proposal — the only way Andrés' identity actually changes."""
    uid = user.get("uid")
    profile_doc = await get_or_create_profile(uid)
    return await evolution_manager.approve(uid, profile_doc, proposal_id)


@router.post("/evolution/{proposal_id}/reject")
async def evolution_reject(proposal_id: str, user=Depends(_verify_token)):
    return await evolution_manager.reject(user.get("uid"), proposal_id)


@router.post("/evolution/rollback")
async def evolution_rollback(body: RollbackRequest, user=Depends(_verify_token)):
    """Restore a prior identity version as a new (auditable, reversible) version."""
    uid = user.get("uid")
    profile_doc = await get_or_create_profile(uid)
    return await evolution_manager.rollback(uid, profile_doc, body.target_version)


# ── V3: creativity (surprise WITH usefulness → self-critique; concept blending) ─

@router.post("/creative/generate")
async def creative_generate(body: CreativeRequest, http_request: Request, user=Depends(_verify_token)):
    """Create one artifact and immediately evaluate it (novelty + usefulness + critique)."""
    uid = user.get("uid")
    profile_doc = await get_or_create_profile(uid)
    if profile_doc.get("development_paused"):
        return {"paused": True, "artifact": None}
    doc = await creativity_engine.generate(
        uid, profile_doc, body.mode, seed=body.seed,
        concept_a=body.concept_a, concept_b=body.concept_b,
        request_headers=http_request.headers,
    )
    return {"artifact": doc, "is_mock": doc.get("is_mock", False)}


@router.get("/creative")
async def creative_list(user=Depends(_verify_token)):
    items = await creativity_engine.list_artifacts(user.get("uid"))
    return {"artifacts": items, "count": len(items)}


@router.delete("/creative/{artifact_id}")
async def creative_delete(artifact_id: str, user=Depends(_verify_token)):
    return await creativity_engine.delete_artifact(user.get("uid"), artifact_id)


# ── V4: skills (draft → safety-gated propose → user approves → sandbox run) ────

@router.post("/skills/draft")
async def skills_draft(body: SkillDraftRequest, http_request: Request, user=Depends(_verify_token)):
    """Andrés drafts a candidate skill (not stored) with a static safety verdict."""
    return await skill_service.draft_skill(
        user.get("uid"), body.task, request_headers=http_request.headers
    )


@router.post("/skills/propose")
async def skills_propose(body: SkillProposal, user=Depends(_verify_token)):
    """Store a proposed skill. Safety-gated: unsafe code is stored as 'blocked'."""
    return await skill_service.propose_skill(user.get("uid"), body.model_dump())


@router.get("/skills")
async def skills_list(user=Depends(_verify_token)):
    items = await skill_service.list_skills(user.get("uid"))
    return {"skills": items, "count": len(items)}


@router.get("/skills/metrics")
async def skills_metrics(user=Depends(_verify_token)):
    return await skill_service.metrics(user.get("uid"))


@router.post("/skills/{skill_id}/approve")
async def skills_approve(skill_id: str, user=Depends(_verify_token)):
    """Activate a pending skill — the only way a skill becomes usable."""
    return await skill_service.approve_skill(user.get("uid"), skill_id)


@router.post("/skills/{skill_id}/reject")
async def skills_reject(skill_id: str, user=Depends(_verify_token)):
    return await skill_service.reject_skill(user.get("uid"), skill_id)


@router.post("/skills/{skill_id}/run")
async def skills_run(skill_id: str, body: SkillRunRequest, user=Depends(_verify_token)):
    """Sandbox-run a pending/active skill against an explicit input."""
    return await skill_service.run_skill(user.get("uid"), skill_id, body.input)


@router.delete("/skills/{skill_id}")
async def skills_delete(skill_id: str, user=Depends(_verify_token)):
    return await skill_service.delete_skill(user.get("uid"), skill_id)


# ── Connected skills: specialized expert agents Andrés can CONSULT on demand ───
# Not sandboxed code, not Andrés' memory — invocable experts that answer WITH
# attribution + their own evidence tags (first: the Enonic 'Red Cross' agent).

class ConnectedConsultRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    lang: str = Field("en", pattern=r"^(en|es|no)$")


@router.get("/connected-skills")
async def connected_skills_list(user=Depends(_verify_token)):
    """List the specialized expert agents Andrés can consult, with availability."""
    return {"skills": connected_skills.list_connected()}


@router.post("/connected-skills/{skill_id}/consult")
async def connected_skills_consult(skill_id: str, body: ConnectedConsultRequest,
                                   http_request: Request, user=Depends(_verify_token)):
    """Andrés consults a connected expert; returns its cited, evidence-tagged
    answer under an attribution envelope (knowledge stays the expert's, not his)."""
    return await connected_skills.consult(
        skill_id, body.question, body.lang,
        request_headers=dict(http_request.headers),
    )


# ── V5: Personality Capsule + identity history (user-initiated, reversible) ────

@router.get("/capsule/export")
async def capsule_export(user=Depends(_verify_token)):
    """A portable, read-only snapshot of Andrés' personality + content manifest."""
    uid = user.get("uid")
    profile_doc = await get_or_create_profile(uid)
    return await capsule_service.export_capsule(uid, profile_doc)


@router.post("/capsule/preview")
async def capsule_preview(body: CapsuleBody, user=Depends(_verify_token)):
    """Show what importing this capsule's identity WOULD change. Changes nothing."""
    uid = user.get("uid")
    profile_doc = await get_or_create_profile(uid)
    return capsule_service.diff_capsule(profile_doc, body.capsule)


@router.post("/capsule/import")
async def capsule_import(body: CapsuleBody, user=Depends(_verify_token)):
    """Apply the capsule's identity, reversibly (snapshots current identity first)."""
    uid = user.get("uid")
    profile_doc = await get_or_create_profile(uid)
    return await capsule_service.import_capsule(uid, profile_doc, body.capsule)


@router.get("/identity/history")
async def identity_history(user=Depends(_verify_token)):
    """Identity version timeline with a readable diff between versions."""
    uid = user.get("uid")
    profile_doc = await get_or_create_profile(uid)
    items = await capsule_service.identity_history(uid, profile_doc)
    return {"history": items, "count": len(items)}


# ── V5: Andrés' own developmental initiative (proposes; the user approves) ─────

@router.post("/development/suggest")
async def development_suggest(body: DevSuggestRequest, http_request: Request, user=Depends(_verify_token)):
    """Andrés proposes, on his own initiative, a few next developmental moves.

    `focus` steers the practical-vs-character mix (balanced 70/30, practical, expressive)."""
    uid = user.get("uid")
    profile_doc = await get_or_create_profile(uid)
    if profile_doc.get("development_paused"):
        return {"paused": True, "suggestions": []}
    items = await development_service.suggest(
        uid, profile_doc, focus=body.focus, request_headers=http_request.headers
    )
    return {"suggestions": items, "count": len(items), "focus": body.focus}


@router.get("/development/suggestions")
async def development_list(status: str = None, user=Depends(_verify_token)):
    items = await development_service.list_suggestions(user.get("uid"), status=status)
    return {"suggestions": items, "count": len(items)}


@router.post("/development/suggestions/{suggestion_id}")
async def development_act(suggestion_id: str, body: SuggestionAction, user=Depends(_verify_token)):
    """Accept (may create a project) or dismiss one of Andrés' suggestions."""
    return await development_service.act_on_suggestion(user.get("uid"), suggestion_id, body.action)


@router.get("/development/timeline")
async def development_timeline(days: int = 14, user=Depends(_verify_token)):
    """A read-only snapshot of Andrés' growth over time (age, identity versions,
    memory counts by type, reflections, skills/projects, and a recent-activity
    series) — for measuring and documenting his development."""
    days = max(7, min(int(days or 14), 90))
    return await progress_service.development_timeline(user.get("uid"), activity_days=days)


# ── V5: curriculum ("a compass, not a school"; modules share the archive lifecycle) ─

@router.get("/curriculum/modules")
async def curriculum_list(user=Depends(_verify_token)):
    items = await curriculum_service.list_modules(user.get("uid"))
    return {"modules": items, "count": len(items)}


@router.post("/curriculum/modules")
async def curriculum_create(body: CurriculumCreate, user=Depends(_verify_token)):
    return await curriculum_service.create_module(user.get("uid"), body.model_dump())


@router.patch("/curriculum/modules/{module_id}")
async def curriculum_update(module_id: str, body: CurriculumPatch, user=Depends(_verify_token)):
    return await curriculum_service.update_module(user.get("uid"), module_id, body.model_dump())


@router.post("/curriculum/modules/{module_id}/approve")
async def curriculum_approve(module_id: str, user=Depends(_verify_token)):
    """A module only becomes active with the user's approval."""
    return await curriculum_service.approve_module(user.get("uid"), module_id)


@router.post("/curriculum/modules/{module_id}/archive")
async def curriculum_archive(module_id: str, body: ProjectArchive, user=Depends(_verify_token)):
    """Abandoning a module still requires a closure reflection (cemetery / compost)."""
    return await curriculum_service.archive_module(user.get("uid"), module_id, body.model_dump())


@router.delete("/curriculum/modules/{module_id}")
async def curriculum_delete(module_id: str, user=Depends(_verify_token)):
    return await curriculum_service.delete_module(user.get("uid"), module_id)
