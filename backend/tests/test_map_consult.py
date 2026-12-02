"""
Map of Knowledge — consult service contract tests (offline, CI-safe).

The service grounds answers in a curated KB mirroring how the Map of Knowledge
module actually works (clusters, data sources, metric semantics, recommendations).
These tests exercise KB integrity, deterministic retrieval, the trilingual mock
path (no LLM) and the LLM parse+sanitize path. No network or model access.

Run: python -m pytest backend/tests/test_map_consult.py -v
"""
import json
import pytest
from unittest.mock import patch, AsyncMock

from backend.services import map_consult as svc

_STATUS = {"supported", "partial", "insufficient"}


def test_knowledge_base_is_wellformed():
    kb = svc.KNOWLEDGE_BASE
    assert len(kb) >= 10
    ids = [c["id"] for c in kb]
    assert len(ids) == len(set(ids))                 # no duplicate ids
    for c in kb:
        assert c["id"] and c["title"] and c["text"]
        assert c["level"] in svc._ALLOWED_LEVELS
        assert c["sources"] and c["tags"]
    # all six clusters are represented
    cluster_titles = {c["title"] for c in kb if c["level"] == "cluster"}
    for name in ("Programming & Development", "AI & Machine Learning", "Development Tools",
                 "Web Technologies", "Data & Analytics", "General Skills"):
        assert any(name in t for t in cluster_titles), f"missing cluster: {name}"


def test_retrieve_surfaces_relevant_chunks():
    # a cluster question surfaces a cluster chunk
    ids = [c["id"] for c in svc.retrieve("which cluster does a python topic go in?")]
    assert any(i.startswith("cluster-") for i in ids)
    # a metrics question surfaces the metric chunks
    metr = [c["level"] for c in svc.retrieve("what does node size and colour mean?")]
    assert "metric" in metr
    # an unrelated query still returns a non-empty, module-fact-grounded default
    fb = svc.retrieve("zzzzz qqqqq")
    assert fb and all(c["level"] == "module-fact" for c in fb)


def test_honesty_rail_chunk_present():
    # the expert must not claim to hold the user's live scores
    live = next((c for c in svc.KNOWLEDGE_BASE if c["id"] == "live-not-mine"), None)
    assert live is not None and live["level"] == "guidance"
    assert "knowledge-map/user" in live["text"]


def test_health_and_knowledge_accessors():
    h = svc.health()
    assert h["status"] == "ok" and h["agent"] == "map_consult"
    assert h["kb_chunks"] == len(svc.knowledge()) == len(svc.KNOWLEDGE_BASE)


@pytest.mark.asyncio
async def test_answer_mock_path_is_wellformed():
    # No LLM available -> deterministic trilingual mock, still fully tagged.
    with patch.object(svc, "ask_ai_unified", None):
        d = await svc.answer("How are topics grouped into clusters?", "es")
    assert d["is_mock"] is True
    assert d["evidence_status"] in _STATUS
    assert d["sections"] and all(s["level"] in svc._ALLOWED_LEVELS for s in d["sections"])
    assert isinstance(d.get("sources_consulted"), list) and d["sources_consulted"]


@pytest.mark.asyncio
async def test_answer_llm_path_parses_and_sanitizes():
    payload = json.dumps({
        "short_answer": "Topics are grouped by keyword pattern-matching into six clusters.",
        "sections": [
            {"kind": "fact", "level": "module-fact",
             "text": "categorize_topic assigns each topic to one of six fixed clusters.",
             "sources": ["backend/knowledge_map_utils.py"]},
            {"kind": "x", "level": "totally-made-up", "text": "y", "sources": []},
        ],
        "evidence_status": "supported",
        "missing_information": [],
        "suggested_next_question": "Want the keyword rule for a specific cluster?",
    })
    with patch.object(svc, "ask_ai_unified", AsyncMock(return_value=payload)):
        d = await svc.answer("how does clustering work?", "en")
    assert d["is_mock"] is False
    assert d["sections"][0]["level"] == "module-fact"
    assert d["sections"][1]["level"] == "guidance"       # off-palette clamped
    assert d["evidence_status"] == "supported"


@pytest.mark.asyncio
async def test_answer_empty_message_guarded():
    with patch.object(svc, "ask_ai_unified", None):
        d = await svc.answer("   ", "en")
    assert d.get("error") == "empty_message"
