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


def test_every_corpus_doc_exists_on_disk():
    """Guards against typo'd paths: a bad entry is silently skipped by the index,
    so assert each help doc actually resolves to a file."""
    import os
    missing = [d for d in appmod._HELP_DOCS
               if not os.path.isfile(os.path.abspath(os.path.join(".", d)))]
    assert not missing, f"_HELP_DOCS entries not found on disk: {missing}"


def test_new_modules_are_retrievable():
    """The module docs added to the corpus should be searchable and indexed."""
    index = _run(appmod.help_search(q="repo analyzer", lang="en", k=3))["index"]
    for doc in (
        "docs/Repo-Analyzer-Cursor-AI-Implementation.md",
        "docs/AI_RISK_ANALYSIS_GUIDE.md",
        "docs/AI_AGENT_BRIDGE_ARCHITECTURE.md",
        "docs/self-correcting-loop-agent-plan.md",
    ):
        assert doc in index, f"{doc} not indexed"
    # A real query returns grounded excerpts (not empty).
    assert _run(appmod.help_search(q="AI risk analysis", lang="en", k=3))["results"]
    assert _run(appmod.help_search(q="self correcting loop builder judge", lang="en", k=3))["results"]


def test_language_agents_help_is_grounded():
    out = _run(appmod.help_search(q="language tutor vocabulary spaced repetition Japanese", lang="en", k=3))
    assert "docs/language-agents-help.md" in out["index"]
    joined = " ".join(r["text"].lower() for r in out["results"])
    assert any(w in joined for w in ("tutor", "vocabulary", "kana", "srs", "language"))


def test_remaining_modules_are_grounded():
    """The last 4 modules (AGI Hub, Heretic, Security Center, Prompt Managers) now have docs."""
    for doc in (
        "docs/agi-hub-help.md",
        "docs/heretic-help.md",
        "docs/security-center-help.md",
        "docs/prompt-managers-help.md",
    ):
        assert doc in appmod._HELP_DOCS
    # Each returns grounded excerpts for a natural question about it.
    assert _run(appmod.help_search(q="AGI progress tracker score models", lang="en", k=3))["results"]
    assert _run(appmod.help_search(q="Heretic model behavior sycophancy verbosity", lang="en", k=3))["results"]
    assert _run(appmod.help_search(q="security center anonymize my data deletion", lang="en", k=3))["results"]
    assert _run(appmod.help_search(q="prompt manager edit test agent prompts", lang="en", k=3))["results"]


def test_coverage_audit_2027_modules_are_grounded():
    """2027-01-01 Nora knowledge-coverage audit: the previously-uncovered modules
    (Knowledge Map, Learning Modules, AgentOps Studio, AI Productivity Agent,
    Enterprise Architecture, Agentic RAG, Presentation Agent) now have docs in the
    corpus and return grounded excerpts for a natural question about each."""
    for doc in (
        "docs/knowledge-map-help.md",
        "docs/learning-modules-help.md",
        "docs/agentops-studio-help.md",
        "docs/ai-productivity-agent-help.md",
        "docs/enterprise-architecture-help.md",
        "docs/agentic-rag-help.md",
        "docs/presentation-agent-help.md",
    ):
        assert doc in appmod._HELP_DOCS, f"{doc} not registered in _HELP_DOCS"
    # Each returns grounded excerpts for a natural question about it.
    assert _run(appmod.help_search(q="knowledge map mastery clusters learning paths", lang="en", k=3))["results"]
    assert _run(appmod.help_search(q="micro-lessons simulations career coach certifications", lang="en", k=3))["results"]
    assert _run(appmod.help_search(q="agentops studio agent catalog flow playbook", lang="en", k=3))["results"]
    assert _run(appmod.help_search(q="productivity agent research brief dispatch Jira tasks", lang="en", k=3))["results"]
    assert _run(appmod.help_search(q="enterprise architecture capabilities applications impact heatmap", lang="en", k=3))["results"]
    assert _run(appmod.help_search(q="agentic rag grounded answers citations embeddings", lang="en", k=3))["results"]
    assert _run(appmod.help_search(q="presentation agent script demo audience Q&A slides", lang="en", k=3))["results"]
    # Learning companions of the Repo/Document analyzers.
    for doc in ("docs/learning-repo-help.md", "docs/learning-document-help.md"):
        assert doc in appmod._HELP_DOCS, f"{doc} not registered in _HELP_DOCS"
    assert _run(appmod.help_search(q="learning repository study module generate quiz progress", lang="en", k=3))["results"]
    assert _run(appmod.help_search(q="learning document library saved analyses search filter", lang="en", k=3))["results"]


def test_coverage_audit_2027_docs_are_localized_es_no():
    """The es/no translations of the 2027 coverage-audit help docs exist and are searchable."""
    import os
    for base in ("knowledge-map-help", "learning-modules-help", "agentops-studio-help",
                 "ai-productivity-agent-help", "enterprise-architecture-help",
                 "agentic-rag-help", "presentation-agent-help",
                 "learning-repo-help", "learning-document-help"):
        for lang in ("es", "no"):
            assert os.path.isfile(f"docs/{base}.{lang}.md"), f"missing docs/{base}.{lang}.md"
    # A Spanish and a Norwegian query both return grounded excerpts.
    assert _run(appmod.help_search(q="mapa del conocimiento dominio rutas de aprendizaje", lang="es", k=3))["results"]
    assert _run(appmod.help_search(q="kunnskapskart mestring klynger læringsstier", lang="no", k=3))["results"]


def test_new_help_docs_are_localized_es_no():
    """The es/no translations of the new help docs resolve and are searchable."""
    import os
    for base in ("language-agents-help", "agi-hub-help", "heretic-help",
                 "security-center-help", "prompt-managers-help"):
        for lang in ("es", "no"):
            assert os.path.isfile(f"docs/{base}.{lang}.md"), f"missing docs/{base}.{lang}.md"
    # A Spanish query returns grounded excerpts; same for Norwegian.
    assert _run(appmod.help_search(q="anonimizar mis datos borrado seguridad", lang="es", k=3))["results"]
    assert _run(appmod.help_search(q="vokabular spaced repetition språklærer", lang="no", k=3))["results"]
