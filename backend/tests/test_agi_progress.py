"""
AGI Progress Tracker — seed integrity + endpoint contract (offline).

Guards the curated DEFAULT_DATA so a bad edit (scores not summing to total,
missing/extra domains, out-of-range values) can't ship silently. No DB needed:
GET falls back to DEFAULT_DATA when the Mongo collection is unavailable.

Run: python -m pytest backend/tests/test_agi_progress.py -v
"""
import pytest
from httpx import AsyncClient, ASGITransport

from backend.app import app
from backend.routers.agi_progress import DEFAULT_DATA

BASE = "http://test"
DOMAINS = {"K", "RW", "M", "R", "WM", "MS", "MR", "V", "A", "S"}


def test_every_model_is_wellformed():
    for it in DEFAULT_DATA:
        d = it.model_dump()
        assert d["model"] and isinstance(d["year"], int)
        # exactly the ten CHC domains, each 0..10
        assert set(d["scores"].keys()) == DOMAINS
        assert all(0 <= v <= 10 for v in d["scores"].values())
        # total is the sum of the ten domains, and within 0..100
        assert d["total"] == sum(d["scores"].values()), f"{d['model']} sum != total"
        assert 0 <= d["total"] <= 100
        # MS (persistent long-term memory) is the shared LLM bottleneck → 0
        assert d["scores"]["MS"] == 0, f"{d['model']} MS should be 0"


def test_models_unique():
    names = [it.model for it in DEFAULT_DATA]
    assert len(names) == len(set(names))


def test_august_2026_refresh_present():
    names = {it.model for it in DEFAULT_DATA}
    # the 2026-08 refresh (incl. the Chinese Kimi models the tracker was updated for)
    for expected in ("Kimi K2.6", "Kimi K3", "GPT-5.6 Sol", "Claude Opus 5",
                     "Gemini 3.6 Flash", "Grok 4.5"):
        assert expected in names, f"missing refreshed model: {expected}"


def test_october_2026_refresh_present():
    names = {it.model for it in DEFAULT_DATA}
    for expected in (
        "Gemini 4 Argon",
        "Gemini 4 Carbon",
        "GPT-6.1 Terra",
        "Kimi K3.1 Pro",
        "Claude Opus 5.5",
        "GPT-6 Astra",
    ):
        assert expected in names, f"missing Oct/Sep frontier model: {expected}"
    # Carbon should sit at the tip of the CHC-breadth seed (AA Index lead Oct/Nov 2026)
    by_name = {it.model: it for it in DEFAULT_DATA}
    assert by_name["Gemini 4 Carbon"].total >= by_name["Claude Opus 5.5"].total
    assert by_name["Gemini 4 Carbon"].year == 2026 and by_name["Gemini 4 Carbon"].month == 10


def test_december_2026_refresh_present():
    names = {it.model for it in DEFAULT_DATA}
    for expected in ("Claude Opus 5.6", "GPT-6.3 Astra", "Gemini Helium"):
        assert expected in names, f"missing Dec-2026 frontier model: {expected}"
    by_name = {it.model: it for it in DEFAULT_DATA}
    # Carbon stays the multimodal CHC-breadth tip: no Dec model exceeds it
    # (they lead the reasoning/text index — a different axis — not breadth).
    carbon = by_name["Gemini 4 Carbon"].total
    for m in ("Claude Opus 5.6", "GPT-6.3 Astra", "Gemini Helium"):
        assert by_name[m].total <= carbon, f"{m} should not exceed Carbon on breadth"
    # Opus 5.6 is the newest index leader → breadth sits at/above its own predecessor
    assert by_name["Claude Opus 5.6"].total >= by_name["Claude Opus 5.5"].total


def test_grok5_present_and_neutral():
    """Grok 5 (public beta 31 Dec 2026) is tracked, placed ABOVE its own Grok 4.7
    predecessor, but neutrally BELOW the Dec index leaders and the Carbon tip — its
    independent AA index (~60) trails them and the 'beats everyone' claims are xAI's."""
    by_name = {it.model: it for it in DEFAULT_DATA}
    assert "Grok 5" in by_name, "missing Grok 5"
    g5 = by_name["Grok 5"]
    assert g5.year == 2026 and g5.month == 12
    assert g5.total > by_name["Grok 4.7"].total, "Grok 5 should improve on Grok 4.7"
    assert g5.total < by_name["Claude Opus 5.6"].total, "Grok 5 below Opus 5.6 (independent index)"
    assert g5.total <= by_name["Gemini 4 Carbon"].total, "Grok 5 must not exceed the Carbon tip"
    assert g5.scores["MS"] == 0  # persistent memory still 0 for all LLMs



@pytest.mark.asyncio
async def test_progress_endpoint_returns_seed():
    async with AsyncClient(transport=ASGITransport(app=app), base_url=BASE) as c:
        r = await c.get("/api/agi/progress")
    assert r.status_code == 200
    data = r.json()
    assert isinstance(data, list) and len(data) >= len(DEFAULT_DATA)
    names = {row["model"] for row in data}
    assert "Kimi K2.6" in names
