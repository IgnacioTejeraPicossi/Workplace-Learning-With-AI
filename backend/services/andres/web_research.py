"""
Andrés — web research (tier-3 external, user-initiated).

Andrés' own research model put external web access as the highest, most cautious
tier. This wires his chat to the app's EXISTING DuckDuckGo search
(`backend.simple_web_search.simple_web_search`) — no new provider, no autonomous
browsing. It only runs when the user turns the 🌐 toggle on for a message; it is
read-only (search, never post); results are injected transparently and Andrés is
told to cite them and to keep clear what came from the web vs his own knowledge.

Returns a structured payload for the response and a prompt block for the LLM. Per
Andrés' own request, the payload carries an explicit **web_access status**
(available | unavailable | failed | off) plus provider, timestamp and
sources_consulted, so he can be honest about whether he actually searched, it
failed, or he's reasoning from prior knowledge. Never raises.

  • available   — searched and got usable results
  • unavailable — searched but nothing usable came back
  • failed      — the search itself errored
  • off         — the user did not turn web access on (handled by the caller)
"""
import re
from datetime import datetime

SEARCH_PROVIDER = "duckduckgo"

# An explicit search directive lets the user hand a clean query straight through,
# e.g. "Busca en la web: IBM quantum roadmap 2026" or "search: bitcoin price".
_DIRECTIVE_RE = re.compile(
    r"^\s*(?:busca(?:r)?(?:\s+en\s+la\s+web)?|b[úu]squeda\s+web|search(?:\s+the\s+web)?"
    r"|web\s+search|s[øo]k(?:\s+p[åa]\s+(?:nett|web))?)\s*[:\-]\s*(.+)$",
    re.IGNORECASE | re.DOTALL,
)

# Short stopword set (EN/ES/NO) for the deterministic offline fallback only.
_STOPWORDS = {
    "the", "a", "an", "and", "or", "of", "to", "in", "on", "for", "with", "is", "are",
    "was", "were", "be", "about", "this", "that", "it", "we", "i", "you", "me", "my",
    "el", "la", "los", "las", "un", "una", "unos", "unas", "y", "o", "de", "del", "en",
    "con", "para", "por", "que", "es", "son", "esto", "este", "esta", "estamos", "con",
    "tema", "sobre", "al", "se", "lo", "su", "sus", "le", "les", "como", "pero", "buena",
    "og", "eller", "av", "til", "om", "det", "er", "en", "et", "som", "på", "med",
}


def _clean(text: str) -> str:
    """Collapse whitespace and strip wrapping quotes/markdown from a query line."""
    t = re.sub(r"\s+", " ", (text or "").strip())
    return t.strip("\"'`*_ ").strip()


def _heuristic_query(message: str) -> str:
    """Deterministic offline distillation: drop quoted/pasted lines, keep the first
    real sentence, strip stopwords. Used when no LLM is available (AI_FORCE_MOCK/no
    key) so the search still gets keywords, not a whole conversation block."""
    lines = [ln.strip() for ln in (message or "").splitlines()
             if ln.strip() and not ln.strip().startswith((">", "#"))]
    text = " ".join(lines) if lines else (message or "")
    words = [w for w in re.findall(r"[\w\-]+", text) if w.lower() not in _STOPWORDS]
    q = " ".join(words[:12]).strip()
    return _clean(q or text)[:200]


async def _llm_distill(message: str) -> str:
    """Ask the LLM for a concise search query. Returns "" on failure/mock so the
    caller falls back to the deterministic heuristic."""
    try:
        try:
            from backend.llm import ask_ai_unified
        except ImportError:
            from llm import ask_ai_unified
        out = await ask_ai_unified(
            prompt=("Extract a concise web search query (3-10 keywords, one line, no "
                    "quotes) that captures what the user wants to find out. Reply with "
                    "ONLY the query.\n\nMessage:\n" + (message or "")[:2000] + "\n\nQuery:"),
            task_type="web_search", complexity="low", max_tokens=40,
        )
    except Exception as e:  # pragma: no cover - defensive
        print(f"⚠️ Andrés query-distill failed: {e}")
        return ""
    if not out or str(out).startswith("[MOCKED RESPONSE"):
        return ""
    return _clean(str(out).splitlines()[0])[:200]


async def build_query(message: str) -> str:
    """Turn a (possibly long, conversational) chat message into a focused web query.

    Priority: (1) an explicit "busca en la web: …"/"search: …" directive wins; (2) a
    short, single-line message is used as-is; (3) a long/multi-line message is
    distilled by the LLM, with a deterministic keyword fallback. Never raises."""
    raw = (message or "").strip()
    if not raw:
        return ""
    m = _DIRECTIVE_RE.match(raw)
    if m:
        return _clean(m.group(1))[:200]
    if len(raw) <= 120 and "\n" not in raw:
        return raw[:200]
    distilled = await _llm_distill(raw)
    return distilled or _heuristic_query(raw)


def off_state() -> dict:
    """The payload when the user did not request web access this turn."""
    return {"used": False, "web_access": "off", "search_provider": SEARCH_PROVIDER,
            "sources_consulted": 0, "citations": []}


def disabled_state() -> dict:
    """The user asked for web (🌐) but the web research tier is turned off."""
    return {"used": False, "web_access": "disabled", "search_provider": SEARCH_PROVIDER,
            "sources_consulted": 0, "citations": []}


async def research(query: str, limit: int = 5) -> dict:
    """Run a fresh web search for `query`. Returns a dict; never raises."""
    now = datetime.utcnow().isoformat()
    base = {"used": True, "query": (query or "").strip(),
            "search_provider": SEARCH_PROVIDER, "last_search_timestamp": now,
            "results": [], "citations": [], "sources_consulted": 0, "fallback_url": None}

    if not base["query"]:
        return {**base, "web_access": "failed", "error": "empty query"}
    try:
        from backend.simple_web_search import simple_web_search, SimpleSearchRequest
        # cap the query length — a pasted article makes a poor search query
        data = await simple_web_search(SimpleSearchRequest(topic=base["query"][:400], limit=limit))
    except Exception as e:  # pragma: no cover - defensive
        print(f"⚠️ Andrés web research failed: {e}")
        return {**base, "web_access": "failed", "error": str(e)}

    results = data.get("results", []) or []
    norm = []
    for r in results:
        # results are SearchResult pydantic models or dicts
        title = getattr(r, "title", None) or (r.get("title") if isinstance(r, dict) else "")
        url = getattr(r, "url", None) or (r.get("url") if isinstance(r, dict) else "")
        snippet = getattr(r, "snippet", None) or (r.get("snippet") if isinstance(r, dict) else "")
        norm.append({"title": title, "url": url, "snippet": snippet})

    citations = [{"n": i + 1, "title": r["title"], "url": r["url"]} for i, r in enumerate(norm)]
    print(f"🌐 Andrés web research: query={base['query'][:120]!r} "
          f"raw={len(results)} parsed={len(norm)}")
    return {
        **base,
        "web_access": "available" if norm else "unavailable",
        "results": norm,
        "citations": citations,
        "sources_consulted": len(norm),
        "fallback_url": data.get("fallback_url"),
    }


def prompt_block(web: dict) -> str:
    """Build the [WEB SEARCH RESULTS] system layer from a research() payload."""
    status = web.get("web_access", "unavailable")
    results = web.get("results", [])
    if status in ("disabled", "off"):
        return (
            f"[WEB ACCESS: {status}] (provider: {web.get('search_provider')})\n"
            "The user turned on web (🌐) for this message, but no live search was run "
            "because your development is currently paused. Tell them honestly that web "
            "search IS available in this app and that you can use it once they resume "
            "your development in Settings. Do NOT claim you have no web capability at "
            "all, and do not invent sources.\n\n"
        )
    if not results:
        detail = ("the search failed" if status == "failed"
                  else "no usable results came back")
        return (
            f"[WEB ACCESS: {status}] (provider: {web.get('search_provider')})\n"
            "The user asked you to consult the web, but " + detail +
            f" for \"{web.get('query', '')}\". Say so honestly; do not invent "
            "sources or claim you found something. You may suggest the DuckDuckGo link.\n\n"
        )
    lines = [
        f"[{i + 1}] {r['title']} — {(r.get('snippet') or '').strip()} ({r['url']})"
        for i, r in enumerate(results)
    ]
    return (
        f"[WEB ACCESS: {status}] (provider: {web.get('search_provider')}, "
        f"{web.get('sources_consulted', 0)} sources)\n"
        "[WEB SEARCH RESULTS] — FRESH results from a DuckDuckGo search the user asked "
        "you to run. Use them to answer. Cite sources inline as [n]. Be clear about "
        "what you just learned from the web versus what you already knew or are "
        "inferring. Never invent URLs or facts beyond these snippets.\n"
        + "\n".join(lines) + "\n\n"
    )
