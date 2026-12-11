"""Offline tests for the Nora Live token-minting router (no real Nuance calls)."""
import os
import importlib

import httpx
import pytest


def _load():
    # Import the router module fresh so env changes are picked up at call time.
    mod = importlib.import_module("backend.routers.nora_live")
    importlib.reload(mod)
    return mod


def test_health_no_key(monkeypatch):
    monkeypatch.delenv("NORA_API_KEY", raising=False)
    mod = _load()
    import asyncio
    out = asyncio.get_event_loop().run_until_complete(mod.health())
    assert out["status"] == "ok" and out["module"] == "nora_live"


@pytest.mark.asyncio
async def test_config_reports_unconfigured(monkeypatch):
    monkeypatch.delenv("NORA_API_KEY", raising=False)
    mod = _load()
    out = await mod.config(user={"uid": "u1"})
    assert out["configured"] is False
    assert out["api_base"].startswith("https://")
    # Never leak a key field.
    assert "NORA_API_KEY" not in out and "api_key" not in out


@pytest.mark.asyncio
async def test_session_token_503_without_key(monkeypatch):
    monkeypatch.delenv("NORA_API_KEY", raising=False)
    mod = _load()
    with pytest.raises(Exception) as ei:
        await mod.session_token(mod.SessionTokenRequest(settings={}), user={"uid": "u1"})
    assert getattr(ei.value, "status_code", None) == 503


@pytest.mark.asyncio
async def test_session_token_mints_with_key(monkeypatch):
    monkeypatch.setenv("NORA_API_KEY", "nk_test_dummy")
    mod = _load()

    captured = {}

    class _Resp:
        status_code = 200
        def json(self):
            return {"token": "st_fake_token"}

    class _Client:
        def __init__(self, *a, **k): ...
        async def __aenter__(self): return self
        async def __aexit__(self, *a): return False
        async def post(self, url, headers=None, json=None):
            captured["url"] = url
            captured["headers"] = headers
            captured["json"] = json
            return _Resp()

    monkeypatch.setattr(mod.httpx, "AsyncClient", _Client)
    out = await mod.session_token(
        mod.SessionTokenRequest(settings={"prompt": "demo", "end_user_id": "SPOOF"}),
        user={"uid": "real-uid"},
    )
    assert out == {"token": "st_fake_token"}
    assert captured["url"].endswith("/session-tokens")
    assert captured["headers"]["Authorization"] == "Bearer nk_test_dummy"
    # Server-side end_user_id wins over anything the client sent.
    assert captured["json"]["end_user_id"] == "real-uid"
    assert captured["json"]["prompt"] == "demo"


class _FakeCursor:
    def __init__(self, docs):
        self._docs = list(docs)
    def sort(self, *a, **k):
        return self
    def limit(self, *a, **k):
        return self
    def __aiter__(self):
        self._i = iter(self._docs)
        return self
    async def __anext__(self):
        try:
            return next(self._i)
        except StopIteration:
            raise StopAsyncIteration


class _FakeColl:
    def __init__(self):
        self.docs = []
    async def insert_one(self, doc):
        self.docs.append(doc)
        return type("R", (), {"inserted_id": "x"})()
    def find(self, q):
        return _FakeCursor([d for d in self.docs if d.get("user_id") == q.get("user_id")])
    async def delete_one(self, q):
        before = len(self.docs)
        self.docs = [d for d in self.docs
                     if not (d.get("id") == q.get("id") and d.get("user_id") == q.get("user_id"))]
        return type("R", (), {"deleted_count": before - len(self.docs)})()


@pytest.mark.asyncio
async def test_practice_log_save_list_delete(monkeypatch):
    mod = _load()
    fake = _FakeColl()
    monkeypatch.setattr(mod, "nora_live_sessions", fake)

    # Empty transcript → 422.
    with pytest.raises(Exception) as ei:
        await mod.save_transcript(mod.TranscriptIn(transcript="   "), user={"uid": "u1"})
    assert getattr(ei.value, "status_code", None) == 422

    # Save one for u1.
    out = await mod.save_transcript(
        mod.TranscriptIn(transcript="Hello Nora", tools_used=["web_search"], camera=True),
        user={"uid": "u1"},
    )
    assert out["id"].startswith("nlive-") and out["user_id"] == "u1" and "_id" not in out

    # u1 sees it; u2 does not (per-user isolation).
    r1 = await mod.list_transcripts(user={"uid": "u1"})
    assert len(r1["sessions"]) == 1 and r1["sessions"][0]["transcript"] == "Hello Nora"
    r2 = await mod.list_transcripts(user={"uid": "u2"})
    assert r2["sessions"] == []

    # Delete wrong id → 404; right id → ok.
    with pytest.raises(Exception) as ei2:
        await mod.delete_transcript("nope", user={"uid": "u1"})
    assert getattr(ei2.value, "status_code", None) == 404
    ok = await mod.delete_transcript(out["id"], user={"uid": "u1"})
    assert ok["ok"] is True
