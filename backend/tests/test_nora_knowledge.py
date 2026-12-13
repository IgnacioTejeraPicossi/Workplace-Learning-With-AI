"""Offline test: Nora Live's knowledge tool is grounded in the WLWAI help corpus.

The `wlwai_knowledge` tool (frontend) calls GET /api/help/search, which searches
`_HELP_DOCS`. These tests guard that the AI Bots help doc is in that corpus and that
a platform question actually retrieves real excerpts (so Nora stops improvising).
"""
import asyncio

import backend.app as appmod


def _run(coro):
    return asyncio.get_event_loop().run_until_complete(coro)


def test_ai_bots_help_in_corpus():
    assert "docs/ai-bots-help.md" in appmod._HELP_DOCS


def test_help_search_retrieves_nora_live_section():
    out = _run(appmod.help_search(q="Nora Live avatar what is saved and sent", lang="en", k=4))
    assert out["success"] is True
    assert "docs/ai-bots-help.md" in out["index"]
    assert out["results"], "expected at least one matching doc section"
    joined = " ".join(r["text"].lower() for r in out["results"])
    assert any(w in joined for w in ("nora", "avatar", "nuance"))


def test_help_search_empty_query_is_safe():
    out = _run(appmod.help_search(q="", lang="en", k=4))
    assert out["success"] is True
    assert out["results"] == []  # nothing to search → no hallucinated hits
    assert "docs/ai-bots-help.md" in out["index"]
