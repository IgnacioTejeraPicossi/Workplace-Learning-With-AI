from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict
from urllib.parse import quote_plus
import asyncio
import time

# DuckDuckGo search via the `ddgs` library. The raw html.duckduckgo.com scrape
# is blocked server-side (HTTP 202 anti-bot), so plain httpx returns 0 results.
# `ddgs` performs the proper vqd-token flow DuckDuckGo expects and returns real
# results. Optional import so the module still loads (honest empty results) if
# the dependency is missing.
try:
    from ddgs import DDGS
except Exception:  # pragma: no cover - dependency missing
    DDGS = None

router = APIRouter()

class SimpleSearchRequest(BaseModel):
    topic: str
    limit: int = 10

class SearchResult(BaseModel):
    title: str
    url: str
    snippet: str

# ddgs 9.x is flaky per-engine: any single backend (including "auto") can raise
# `DDGSException: No results found` while another engine answers the SAME query
# fine (observed: "auto"/google/bing fail, "yahoo" returns results). So we try a
# chain of backends and return the first that yields results — far more reliable
# than any single backend. Order: "auto" (fast, internally rotates) first, then
# explicit engines as fallbacks.
_DDGS_BACKENDS = ("auto", "yahoo", "google", "bing", "brave", "mojeek")
_DDGS_ATTEMPTS = 2        # a full-chain failure is often transient — retry once
_DDGS_RETRY_SLEEP_S = 0.6


def _ddgs_text_sync(query: str, limit: int):
    """Blocking ddgs text search — run via asyncio.to_thread.

    Tries each backend in `_DDGS_BACKENDS` until one returns results, and retries
    the whole chain once because `DDGSException: No results found` is frequently
    transient (observed: same query returns 0 then 5 on the very next attempt).
    Returns the raw ddgs result dicts ([{title, href, body}, ...]). Raises the last
    error only if EVERY backend failed on EVERY attempt (the async caller turns
    that into an honest empty result set + a DuckDuckGo fallback link).
    """
    last_exc = None
    for attempt in range(_DDGS_ATTEMPTS):
        with DDGS() as ddgs:
            for backend in _DDGS_BACKENDS:
                try:
                    res = list(ddgs.text(query, max_results=limit, backend=backend))
                except Exception as e:
                    last_exc = e
                    continue
                if res:
                    if backend != _DDGS_BACKENDS[0] or attempt > 0:
                        print(f"🌐 ddgs: backend '{backend}' answered {len(res)} "
                              f"(attempt {attempt + 1}) for: {query[:80]}")
                    return res
        if attempt + 1 < _DDGS_ATTEMPTS:
            time.sleep(_DDGS_RETRY_SLEEP_S)
    if last_exc is not None:
        raise last_exc
    return []


@router.post("/simple-search")
async def simple_web_search(request: SimpleSearchRequest):
    """Web search using DuckDuckGo via the `ddgs` library (no API key required).

    Uses the user's query verbatim. `ddgs` handles DuckDuckGo's vqd anti-bot
    flow, so it returns real results where the old raw html.duckduckgo.com
    scrape only got an HTTP 202 challenge page (0 results). On throttling or a
    network error we return an honest empty result set plus a link to run the
    same query on DuckDuckGo — the frontend renders a localized "no results"
    state. Response shape is unchanged (results / query / provider / fallback_url).
    """
    query = (request.topic or "").strip()
    if not query:
        raise HTTPException(status_code=422, detail="Empty search query")
    limit = request.limit or 10
    ddg_url = f"https://duckduckgo.com/?q={quote_plus(query)}"

    if DDGS is None:
        print("⚠️ ddgs library not installed — returning empty web-search results")
        return {"results": [], "query": query, "provider": "DuckDuckGo", "fallback_url": ddg_url}

    try:
        # ddgs is synchronous/blocking — run it off the event loop.
        raw = await asyncio.to_thread(_ddgs_text_sync, query, limit)
    except Exception as e:
        # DuckDuckGo throttling (rate limit) or a network error — be honest.
        print(f"⚠️ ddgs search failed for '{query}': {type(e).__name__}: {e}")
        return {"results": [], "query": query, "provider": "DuckDuckGo", "fallback_url": ddg_url}

    results = []
    for item in raw[:limit]:
        title = (item.get("title") or "").strip()
        url = (item.get("href") or item.get("url") or "").strip()
        snippet = (item.get("body") or item.get("snippet") or "").strip()
        if not url or not title:
            continue
        results.append(SearchResult(
            title=title,
            url=url,
            snippet=(snippet[:200] + "...") if len(snippet) > 200 else snippet,
        ))

    if not results:
        print(f"⚠️ ddgs returned no usable results for: {query}")
        return {"results": [], "query": query, "provider": "DuckDuckGo", "fallback_url": ddg_url}

    return {"results": results[:limit], "query": query, "provider": "DuckDuckGo"}

@router.get("/search-health")
async def search_health():
    """Health check for search service"""
    return {"status": "healthy", "service": "duckduckgo-web-search"}


# ── AI + Internet: grounded answer with citations (1.30.7) ───────────────────
# Makes the "Web Search (AI + Internet)" module actually AI-grounded: it runs a
# fresh DuckDuckGo search and asks the LLM to synthesize a concise, cited answer
# using ONLY those sources. Reusable by other modules that need current info.
# Offline-safe: if no LLM is configured the answer falls back to a deterministic
# grounded extract of the top sources and is flagged is_mock=True.

def _deterministic_answer(query: str, results: List[SearchResult]) -> str:
    """Honest offline summary: the top source extracts, no fabrication."""
    lines = [f'Top sources found for "{query}":']
    for i, r in enumerate(results[:3]):
        snip = (r.snippet or "").strip()
        lines.append(f"[{i + 1}] {r.title}" + (f" — {snip}" if snip else ""))
    lines.append("(AI synthesis is unavailable offline — showing grounded source extracts.)")
    return "\n".join(lines)


def _synthesize_answer(query: str, results: List[SearchResult]):
    """Return (answer, is_mock). Never raises; falls back deterministically."""
    if not results:
        return "", False
    context = "\n".join(
        f"[{i + 1}] {r.title}\n{(r.snippet or '').strip()}\n({r.url})"
        for i, r in enumerate(results)
    )
    prompt = (
        "You are a research assistant. Using ONLY the numbered web sources below "
        "(their titles and snippets), write a concise, useful answer to the user's "
        "query in 3-6 sentences, citing sources inline as [n]. The snippets may be "
        "short — when they don't contain full details, still summarize the main "
        "themes and signals the sources point to, and note briefly that it is based "
        "on titles/snippets rather than refusing to answer. Do not invent specific "
        "facts, numbers or URLs beyond what the sources state.\n\n"
        f"User query: {query}\n\nSources:\n{context}\n\nAnswer:"
    )
    try:
        try:
            from backend.llm import ask_ai_unified_sync
        except ImportError:
            from llm import ask_ai_unified_sync
        result = ask_ai_unified_sync(
            prompt=prompt, task_type="web_search", complexity="medium", max_tokens=500
        )
    except Exception as e:  # pragma: no cover - defensive
        print(f"⚠️ AI web-search synthesis failed: {e}")
        result = None

    if not result or result.startswith("[MOCKED RESPONSE"):
        return _deterministic_answer(query, results), True
    return result.strip(), False


# ── Per-query result cache + in-flight de-duplication ────────────────────────
# DuckDuckGo throttles the HTML endpoint (intermittent 202s), and React 18
# StrictMode fires each FreshInsights panel's fetch twice in dev. A tiny
# in-memory TTL cache plus in-flight de-duplication collapses repeated/concurrent
# identical queries into a SINGLE upstream search, and remembers good answers for
# a while — fewer DuckDuckGo hits, fewer 202s, and the StrictMode double-call is
# served once. In-memory only (per process); fine for this best-effort feature.
_WS_CACHE = {}        # key -> (expires_at_monotonic, data)
_WS_INFLIGHT = {}     # key -> asyncio.Future for an in-progress computation
_WS_STATE_LOCK = asyncio.Lock()
_WS_TTL_OK_S = 900    # cache answers WITH results for 15 min
_WS_TTL_EMPTY_S = 60  # cache empty/throttled answers only briefly (recover fast)


def _ws_cache_clear() -> None:
    """Clear the web-search cache + in-flight map. Used by tests for isolation."""
    _WS_CACHE.clear()
    _WS_INFLIGHT.clear()


def _ws_cache_get(key):
    entry = _WS_CACHE.get(key)
    if not entry:
        return None
    expires_at, data = entry
    if time.monotonic() >= expires_at:
        _WS_CACHE.pop(key, None)
        return None
    return data


def _ws_cache_put(key, data) -> None:
    # Good results linger; an empty/throttled result expires quickly so the panel
    # can recover as soon as DuckDuckGo stops rate-limiting.
    ttl = _WS_TTL_OK_S if data.get("results") else _WS_TTL_EMPTY_S
    _WS_CACHE[key] = (time.monotonic() + ttl, data)


async def _compute_web_search_ai(query: str, limit: int) -> Dict:
    """Run the actual search + AI synthesis for one query (no caching)."""
    search = await simple_web_search(SimpleSearchRequest(topic=query, limit=limit))
    results = search.get("results", [])
    answer, is_mock = _synthesize_answer(query, results)
    citations = [
        {"n": i + 1, "title": r.title, "url": r.url} for i, r in enumerate(results)
    ]
    return {
        "query": query,
        "answer": answer,
        "citations": citations,
        "results": results,
        "is_mock": is_mock,
        "provider": "DuckDuckGo + AI",
        "fallback_url": search.get("fallback_url"),
    }


@router.post("/web-search-ai")
async def web_search_ai(request: SimpleSearchRequest):
    """Fresh web search + AI-synthesized, cited answer (reusable across modules).

    Cached per (query, limit): a still-fresh result is served from cache, and
    identical concurrent requests share one upstream search instead of each
    hitting DuckDuckGo. Responses served without a new search carry cached=True.
    """
    query = (request.topic or "").strip()
    if not query:
        raise HTTPException(status_code=422, detail="Empty search query")
    limit = request.limit or 6
    key = (query.lower(), limit)

    async with _WS_STATE_LOCK:
        cached = _ws_cache_get(key)
        if cached is not None:
            return {**cached, "cached": True}
        fut = _WS_INFLIGHT.get(key)
        is_owner = fut is None
        if is_owner:
            fut = asyncio.get_running_loop().create_future()
            _WS_INFLIGHT[key] = fut

    if not is_owner:
        # Another request is already running this exact query — reuse its result.
        data = await fut
        return {**data, "cached": True}

    try:
        data = await _compute_web_search_ai(query, limit)
        async with _WS_STATE_LOCK:
            _ws_cache_put(key, data)
        if not fut.done():
            fut.set_result(data)
        return data
    except Exception as e:
        if not fut.done():
            fut.set_exception(e)
        raise
    finally:
        async with _WS_STATE_LOCK:
            _WS_INFLIGHT.pop(key, None)
