"""
Map of Knowledge — consult surface (grounded Q&A over the module's own design).
================================================================================
The Map of Knowledge module visualizes a learner's journey across knowledge
domains: topics (extracted from micro-lessons and saved videos) grouped into
clusters, drawn as nodes whose SIZE is the learner's mastery and whose COLOUR is
the cluster. It had no question→answer function; this adds one so the map can be
**consulted** as a connected skill by Andrés the Robot (and reused elsewhere).

Same honest "RAG-lite" pattern as `enonic_red_cross.py` / `agi_consult.py`: answers
are grounded in a CURATED knowledge base that mirrors how the module ACTUALLY works
(verified in `backend/knowledge_map_utils.py` + the `/api/knowledge-map/*` routes) —
the 6 keyword-matched clusters, the two data sources, the metric semantics, and the
recommendation logic. Each chunk carries an evidence level; retrieval is keyword
overlap; generation goes through the shared LLM with a trilingual mock fallback.

HONESTY RAIL: this expert explains HOW THE MAP WORKS — it does NOT hold the
learner's live per-user scores. Cluster/topic counts and mastery percentages are
dynamic and read from the map itself (`/api/knowledge-map/user/{id}`); the expert
never fabricates a specific number for "your" map.
"""
import json
import re
from typing import Any, Dict, List, Optional

try:
    from backend.llm import ask_ai_unified
except Exception:  # pragma: no cover
    try:
        from llm import ask_ai_unified  # type: ignore
    except Exception:
        ask_ai_unified = None  # type: ignore


MAP_CONSULT_VERSION = "1.0.0"

_MAX_MESSAGE_CHARS = 4000
_MAX_HISTORY_TURNS = 6
_RETRIEVE_K = 5

_LANG_INSTRUCTIONS = {
    "en": "Respond in English.",
    "es": "Responde en español.",
    "no": "Svar på norsk.",
}

# Evidence levels for this agent (a learning-map palette).
#   module-fact   — how the module is built (verified in code)
#   metric        — meaning of a visual metric (node size / colour / mastery)
#   cluster       — a specific knowledge cluster and its keyword rule
#   recommendation— how next-topic / gap recommendations are chosen
#   navigation    — how to search, filter and read the map UI
#   guidance      — general how-to / honest caveats
#   unsupported   — not covered by the module
_ALLOWED_LEVELS = {
    "module-fact", "metric", "cluster", "recommendation",
    "navigation", "guidance", "unsupported",
}

_SRC_MODULE = "Map of Knowledge module — WLWAI (KnowledgeMap UI)"
_SRC_CODE = "backend/knowledge_map_utils.py + /api/knowledge-map/* routes"


def _cluster_chunk(cid: str, name: str, keywords: List[str]) -> Dict[str, Any]:
    return {
        "id": f"cluster-{cid}",
        "title": f"Cluster — {name}",
        "level": "cluster",
        "text": (f"The '{name}' cluster collects topics whose label matches any of these "
                 f"keywords: {', '.join(keywords)}. Clustering is deterministic keyword "
                 f"pattern-matching (categorize_topic), not a per-topic AI call."),
        "sources": [_SRC_CODE],
        "tags": [cid, name.lower(), "cluster", "category"] + keywords,
    }


# ─── Curated knowledge base (mirrors how the module actually works) ──────────
KNOWLEDGE_BASE: List[Dict[str, Any]] = [
    {
        "id": "purpose",
        "title": "What the Map of Knowledge is",
        "level": "module-fact",
        "text": ("The Map of Knowledge visualizes your learning journey across knowledge domains "
                 "as a node graph. Each node is a topic; node SIZE indicates your mastery level "
                 "and node COLOUR indicates the cluster the topic belongs to. It is a map of where "
                 "your learning is, not a test or a grade."),
        "sources": [_SRC_MODULE],
        "tags": ["map", "purpose", "visualize", "journey", "nodes", "graph", "domains"],
    },
    {
        "id": "data-sources",
        "title": "Where the topics come from",
        "level": "module-fact",
        "text": ("Topics are extracted from two GLOBAL data sources: your micro-lessons and your "
                 "saved videos. Each topic keeps a label, which source it came from, and an "
                 "activity count (how many lessons/videos touch it). Add more micro-lessons or "
                 "save more videos on a subject and new topics appear on the map."),
        "sources": [_SRC_CODE],
        "tags": ["data", "sources", "micro-lessons", "micro_lessons", "videos", "topics", "count"],
    },
    {
        "id": "clustering",
        "title": "How topics are grouped into clusters",
        "level": "module-fact",
        "text": ("A topic is placed into one of six fixed clusters by fast keyword pattern-matching "
                 "on its label (categorize_topic). It is deterministic and runs with no AI call per "
                 "topic; anything that matches none of the specific clusters falls into 'General Skills'."),
        "sources": [_SRC_CODE],
        "tags": ["cluster", "category", "pattern", "keyword", "grouping", "categorize"],
    },
    # The six clusters and their exact keyword rules (from categorize_topic).
    _cluster_chunk("programming", "Programming & Development",
                   ["python", "javascript", "java", "pascal", "programming", "code", "development"]),
    _cluster_chunk("ai", "AI & Machine Learning",
                   ["ai", "machine learning", "llm", "openai", "rag", "agentic", "chatgpt",
                    "artificial intelligence"]),
    _cluster_chunk("devtools", "Development Tools",
                   ["studio", "localhost", "port", "tool", "ide", "environment"]),
    _cluster_chunk("web", "Web Technologies",
                   ["web", "api", "http", "url", "frontend", "backend"]),
    _cluster_chunk("data", "Data & Analytics",
                   ["data", "analytics", "science", "database", "sql", "nosql"]),
    {
        "id": "cluster-general",
        "title": "Cluster — General Skills",
        "level": "cluster",
        "text": ("'General Skills' is the fallback cluster: any topic whose label matches none of the "
                 "five specific clusters (Programming & Development, AI & Machine Learning, Development "
                 "Tools, Web Technologies, Data & Analytics) lands here. On a broad corpus it is often "
                 "the largest cluster, which is expected, not a bug."),
        "sources": [_SRC_CODE],
        "tags": ["general", "skills", "fallback", "cluster", "other"],
    },
    {
        "id": "metric-size-colour",
        "title": "What node size and colour mean",
        "level": "metric",
        "text": ("Node SIZE encodes your mastery of that topic (bigger = more mastered) and node "
                 "COLOUR encodes its cluster, so at a glance you see both what you know and how it is "
                 "distributed across domains. The cluster legend chips show each cluster's topic count "
                 "and average mastery."),
        "sources": [_SRC_MODULE],
        "tags": ["node", "size", "colour", "color", "mastery", "legend", "chips", "average"],
    },
    {
        "id": "mastery-scale",
        "title": "How mastery is scored",
        "level": "metric",
        "text": ("Mastery is a per-user score from 0.0 to 1.0. It starts from a base and grows as you "
                 "complete activities on a topic (micro-lessons, videos and other learning actions each "
                 "add a capped boost), never exceeding 1.0. A brand-new or untouched corpus shows 0%, "
                 "which simply means 'not started yet', not a low grade."),
        "sources": [_SRC_CODE],
        "tags": ["mastery", "score", "0", "100", "percent", "boost", "activity", "progress"],
    },
    {
        "id": "recommendations",
        "title": "How the map recommends what to learn next",
        "level": "recommendation",
        "text": ("Recommendations prioritise two things: topics with LOW mastery (roughly 30% or less) "
                 "and topics you have not started yet. The single 'recommended next' topic is your "
                 "lowest-mastery topic. Semantic 'related topics' use a lightweight vector search over "
                 "hash-based topic embeddings."),
        "sources": [_SRC_CODE],
        "tags": ["recommend", "next", "gap", "low", "mastery", "vector", "embedding", "related"],
    },
    {
        "id": "navigation",
        "title": "Reading and navigating the map",
        "level": "navigation",
        "text": ("Use the search box to find topics, the cluster dropdown and the level filter to narrow "
                 "the view, and the 'X of N topics' counter to see how much the filters show. The graph "
                 "supports zoom and re-centre. Clear filters to return to the full map."),
        "sources": [_SRC_MODULE],
        "tags": ["search", "filter", "level", "cluster", "zoom", "navigate", "counter", "topics"],
    },
    {
        "id": "live-not-mine",
        "title": "Live numbers come from your map, not from me",
        "level": "guidance",
        "text": ("Your exact figures — how many topics you have, each cluster's size, your mastery "
                 "percentages, your current gaps — are dynamic and read live from your own map "
                 "(the /api/knowledge-map/user endpoint). This expert explains how the map works and how "
                 "to read it; it does not hold or invent your personal scores. Open the Map of Knowledge "
                 "to see your current state."),
        "sources": [_SRC_MODULE],
        "tags": ["live", "personal", "scores", "gaps", "current", "honest", "dynamic", "privacy"],
    },
]

_STOPWORDS = {
    "the", "a", "an", "and", "or", "of", "to", "in", "is", "are", "on", "that",
    "this", "it", "as", "be", "for", "with", "what", "how", "why", "does", "do",
    "can", "we", "you", "i", "if", "not", "but", "by", "at", "from", "about", "my",
    "el", "la", "los", "las", "un", "una", "de", "que", "y", "o", "es", "en",
    "por", "para", "con", "se", "su", "como", "qué", "cómo", "mi", "mis",
    "og", "et", "som", "på", "av", "til", "hva", "hvordan", "min", "mitt",
}


def _tokens(text: str) -> set:
    return {w for w in re.findall(r"[a-zA-ZÀ-ÿ0-9]+", (text or "").lower())
            if len(w) > 2 and w not in _STOPWORDS}


def retrieve(message: str, k: int = _RETRIEVE_K) -> List[Dict[str, Any]]:
    """Rank KB chunks for grounding. Deterministic; no LLM. Always non-empty."""
    q = _tokens(message)
    scored = []
    for chunk in KNOWLEDGE_BASE:
        hay = _tokens(chunk["text"]) | {t.lower() for t in chunk["tags"]} | _tokens(chunk["title"])
        overlap = len(q & hay)
        tag_hit = sum(1 for t in chunk["tags"] if t.lower() in (message or "").lower())
        score = overlap + 2 * tag_hit
        if score > 0:
            scored.append((score, chunk))
    scored.sort(key=lambda x: x[0], reverse=True)
    if not scored:
        # default: the module-fact chunks so an answer is always grounded in what the map is
        return [c for c in KNOWLEDGE_BASE if c["level"] == "module-fact"][:k]
    return [c for _, c in scored[:k]]


def _grounding_block(chunks: List[Dict[str, Any]]) -> str:
    lines = ["[GROUNDING SOURCES — curated, each tagged by evidence level]"]
    for c in chunks:
        lines.append(f"- ({c['level']}) {c['title']}: {c['text']} Sources: {', '.join(c['sources'])}")
    return "\n".join(lines)


def _system_prompt(lang: str) -> str:
    return (
        "You are the Map of Knowledge expert inside Workplace Learning With AI — a grounded guide to "
        "the learner's knowledge-map module: the clusters, the topics, what the visual metrics mean, "
        "where the data comes from, and how recommendations work.\n\n"
        "EPISTEMIC DISCIPLINE: tag every section with exactly one level from: module-fact | metric | "
        "cluster | recommendation | navigation | guidance. Explain HOW THE MAP WORKS; do NOT state the "
        "learner's personal numbers (topic counts, mastery percentages, current gaps) — those are live "
        "and read from their own map, so point them there instead of inventing a figure.\n\n"
        "Ground your answer in the provided GROUNDING SOURCES; prefer them over free recall and cite "
        "their sources. If the sources don't cover the question, say so and name what is missing.\n\n"
        "Return ONLY valid JSON, no markdown, with this shape:\n"
        "{"
        '"short_answer":"<one plain-language paragraph>",'
        '"sections":[{"kind":"fact|metric|cluster|recommendation|navigation|guidance",'
        '"level":"module-fact|metric|cluster|recommendation|navigation|guidance",'
        '"text":"<2-4 sentences>","sources":["<source>"]}],'
        '"evidence_status":"supported|partial|insufficient",'
        '"missing_information":["<what would strengthen the answer>"],'
        '"suggested_next_question":"<one good follow-up>"'
        "}\n\n"
        "Keep each section short; include at least one section; cite sources from the grounding block. "
        f"{_LANG_INSTRUCTIONS.get(lang, _LANG_INSTRUCTIONS['en'])}"
    )


_MOCK = {
    "en": {"short": ("Here is how your Map of Knowledge works, tagged by evidence level — it shows your "
                     "topics (from micro-lessons and videos) grouped into clusters, with node size for "
                     "mastery and colour for cluster. For your exact numbers, open the map itself."),
           "missing": "Your live per-user figures (topic counts, mastery %, current gaps) — read from your own map.",
           "next": "Want the cluster rules, the metric meanings, or how recommendations are chosen?"},
    "es": {"short": ("Así funciona tu Map of Knowledge, etiquetado por nivel de evidencia — muestra tus "
                     "temas (de micro-lecciones y vídeos) agrupados en clusters, con el tamaño del nodo "
                     "para la maestría y el color para el cluster. Para tus cifras exactas, abre el mapa."),
           "missing": "Tus cifras en vivo (nº de temas, % de maestría, lagunas actuales) — se leen de tu propio mapa.",
           "next": "¿Quieres las reglas de los clusters, el significado de las métricas, o cómo se eligen las recomendaciones?"},
    "no": {"short": ("Slik fungerer Map of Knowledge, merket etter evidensnivå — den viser temaene dine "
                     "(fra mikroleksjoner og videoer) gruppert i klynger, med nodestørrelse for mestring "
                     "og farge for klynge. For dine eksakte tall, åpne selve kartet."),
           "missing": "Dine live tall (antall temaer, mestrings-%, nåværende hull) — leses fra ditt eget kart.",
           "next": "Vil du ha klyngereglene, hva metrikkene betyr, eller hvordan anbefalinger velges?"},
}


def _mock_lang(lang: str) -> str:
    return lang if lang in _MOCK else "en"


def _make_mock(lang: str, chunks: List[Dict[str, Any]]) -> Dict[str, Any]:
    m = _MOCK[_mock_lang(lang)]
    sections = [{"kind": c["level"].split("-")[0], "level": c["level"],
                 "text": c["text"], "sources": c["sources"]}
                for c in chunks[:3]]
    if not sections:
        sections = [{"kind": "fact", "level": "module-fact",
                     "text": KNOWLEDGE_BASE[0]["text"], "sources": [_SRC_MODULE]}]
    return {
        "short_answer": m["short"],
        "sections": sections,
        "evidence_status": "partial",
        "missing_information": [m["missing"]],
        "suggested_next_question": m["next"],
        "sources_consulted": sorted({s for c in chunks for s in c["sources"]}),
        "is_mock": True,
        "version": MAP_CONSULT_VERSION,
    }


def _sanitize(parsed: Dict[str, Any], chunks: List[Dict[str, Any]]) -> Dict[str, Any]:
    parsed.setdefault("short_answer", "")
    clean = []
    for s in (parsed.get("sections") or []):
        if not isinstance(s, dict):
            continue
        lvl = s.get("level")
        s["level"] = lvl if lvl in _ALLOWED_LEVELS else "guidance"
        s.setdefault("kind", "fact")
        s.setdefault("text", "")
        s.setdefault("sources", [])
        clean.append(s)
    parsed["sections"] = clean
    es = parsed.get("evidence_status")
    parsed["evidence_status"] = es if es in {"supported", "partial", "insufficient"} else "partial"
    if not isinstance(parsed.get("missing_information"), list):
        parsed["missing_information"] = []
    parsed.setdefault("suggested_next_question", "")
    parsed.setdefault("sources_consulted", sorted({s for c in chunks for s in c["sources"]}))
    return parsed


async def answer(message: str, lang: str = "en",
                 history: Optional[List[Dict[str, str]]] = None) -> Dict[str, Any]:
    """One grounded, evidence-tagged answer about the Map of Knowledge module."""
    message = (message or "").strip()
    if not message:
        return {"error": "empty_message"}
    if len(message) > _MAX_MESSAGE_CHARS:
        message = message[:_MAX_MESSAGE_CHARS] + "…"

    chunks = retrieve(message)

    if ask_ai_unified is not None:
        try:
            messages = [{"role": "system", "content": _system_prompt(lang)},
                        {"role": "system", "content": _grounding_block(chunks)}]
            for turn in (history or [])[-_MAX_HISTORY_TURNS:]:
                role = turn.get("role")
                content = (turn.get("content") or "").strip()
                if role in ("user", "assistant") and content:
                    messages.append({"role": role, "content": content[:2000]})
            messages.append({"role": "user", "content": message})
            raw = await ask_ai_unified(messages=messages, task_type="analysis",
                                       complexity="high", max_tokens=1500)
            if raw and not raw.startswith("[MOCKED RESPONSE"):
                clean = raw.strip()
                if clean.startswith("```"):
                    parts = clean.split("```")
                    clean = parts[1] if len(parts) > 1 else clean
                    if clean.startswith("json"):
                        clean = clean[4:]
                parsed = json.loads(clean.strip())
                parsed = _sanitize(parsed, chunks)
                parsed["is_mock"] = False
                parsed["version"] = MAP_CONSULT_VERSION
                return parsed
        except Exception:
            pass

    return _make_mock(lang, chunks)


def knowledge() -> List[Dict[str, Any]]:
    return [{"id": c["id"], "title": c["title"], "level": c["level"],
             "text": c["text"], "sources": c["sources"], "tags": c["tags"]}
            for c in KNOWLEDGE_BASE]


def health() -> Dict[str, Any]:
    return {
        "status": "ok",
        "agent": "map_consult",
        "version": MAP_CONSULT_VERSION,
        "kb_chunks": len(KNOWLEDGE_BASE),
        "llm_available": ask_ai_unified is not None,
    }
