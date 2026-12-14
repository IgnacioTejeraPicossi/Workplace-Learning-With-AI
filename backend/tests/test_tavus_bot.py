"""Offline tests for the Tavus bot router (no real Tavus calls)."""
import asyncio
import importlib

import pytest


def _load():
    # Import fresh so env changes are picked up at call time.
    mod = importlib.import_module("backend.routers.tavus_bot")
    importlib.reload(mod)
    return mod


def test_health():
    mod = _load()
    out = asyncio.get_event_loop().run_until_complete(mod.health())
    assert out["status"] == "ok" and out["module"] == "tavus_bot"


@pytest.mark.asyncio
async def test_config_reports_unconfigured(monkeypatch):
    monkeypatch.delenv("TAVUS_API_KEY", raising=False)
    mod = _load()
    out = await mod.config(user={"uid": "u1"})
    assert out["configured"] is False
    assert out["languages"] == ["no", "es", "en"]
    assert out["api_base"].startswith("https://")
    # Never leak the key.
    assert "TAVUS_API_KEY" not in out and "api_key" not in out


@pytest.mark.asyncio
async def test_create_503_without_key(monkeypatch):
    monkeypatch.delenv("TAVUS_API_KEY", raising=False)
    mod = _load()
    with pytest.raises(Exception) as ei:
        await mod.create_conversation(mod.ConversationRequest(languages=["no"]), user={"uid": "u1"})
    assert getattr(ei.value, "status_code", None) == 503


@pytest.mark.asyncio
async def test_create_builds_payload_and_returns_urls(monkeypatch):
    monkeypatch.setenv("TAVUS_API_KEY", "tv_test_dummy")
    monkeypatch.delenv("TAVUS_PAL_ID", raising=False)
    monkeypatch.delenv("TAVUS_FACE_ID", raising=False)
    mod = _load()

    captured = {}

    class _Resp:
        status_code = 200
        def json(self):
            return {
                "conversation_id": "c123456",
                "conversation_url": "https://tavus.daily.co/c123456",
                "room_url": "https://maker.tavus.io/room/c123456",
                "status": "active",
            }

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
    out = await mod.create_conversation(
        mod.ConversationRequest(languages=["no", "es", "en"], context="Be a QA tutor", max_seconds=120),
        user={"uid": "u1"},
    )
    assert out["conversation_url"] == "https://tavus.daily.co/c123456"
    assert out["room_url"].startswith("https://maker.tavus.io/room/")
    assert out["conversation_id"] == "c123456"
    # Correct endpoint + auth header (key, never leaked elsewhere).
    assert captured["url"].endswith("/v2/conversations")
    assert captured["headers"]["x-api-key"] == "tv_test_dummy"
    # Falls back to the stock face when no PAL is configured.
    assert captured["json"]["face_id"] == mod.DEFAULT_FACE_ID
    assert "pal_id" not in captured["json"]
    # Languages carried through (first opens the conversation).
    assert captured["json"]["properties"]["languages"] == ["no", "es", "en"]
    assert captured["json"]["properties"]["max_call_duration"] == 120
    assert captured["json"]["conversational_context"] == "Be a QA tutor"


@pytest.mark.asyncio
async def test_create_prefers_pal_over_face(monkeypatch):
    monkeypatch.setenv("TAVUS_API_KEY", "tv_test_dummy")
    monkeypatch.setenv("TAVUS_PAL_ID", "p22f53b7b4b9")
    mod = _load()

    captured = {}

    class _Resp:
        status_code = 200
        def json(self):
            return {"conversation_id": "c1", "conversation_url": "https://tavus.daily.co/c1"}

    class _Client:
        def __init__(self, *a, **k): ...
        async def __aenter__(self): return self
        async def __aexit__(self, *a): return False
        async def post(self, url, headers=None, json=None):
            captured["json"] = json
            return _Resp()

    monkeypatch.setattr(mod.httpx, "AsyncClient", _Client)
    await mod.create_conversation(mod.ConversationRequest(languages=["es"]), user={"uid": "u1"})
    assert captured["json"]["pal_id"] == "p22f53b7b4b9"
    assert "face_id" not in captured["json"]


@pytest.mark.asyncio
async def test_create_passes_through_tavus_error(monkeypatch):
    monkeypatch.setenv("TAVUS_API_KEY", "tv_test_dummy")
    mod = _load()

    class _Resp:
        status_code = 400
        def json(self):
            return {"error": "Either face_id or a pal_id with a default face must be present"}

    class _Client:
        def __init__(self, *a, **k): ...
        async def __aenter__(self): return self
        async def __aexit__(self, *a): return False
        async def post(self, url, headers=None, json=None):
            return _Resp()

    monkeypatch.setattr(mod.httpx, "AsyncClient", _Client)
    with pytest.raises(Exception) as ei:
        await mod.create_conversation(mod.ConversationRequest(languages=["no"]), user={"uid": "u1"})
    # 400 is passed through (not collapsed to 502) with Tavus' message.
    assert getattr(ei.value, "status_code", None) == 400
    assert "face_id" in str(getattr(ei.value, "detail", ""))


@pytest.mark.asyncio
async def test_end_conversation(monkeypatch):
    monkeypatch.setenv("TAVUS_API_KEY", "tv_test_dummy")
    mod = _load()

    captured = {}

    class _Resp:
        status_code = 200
        def json(self):
            return {}

    class _Client:
        def __init__(self, *a, **k): ...
        async def __aenter__(self): return self
        async def __aexit__(self, *a): return False
        async def post(self, url, headers=None, json=None):
            captured["url"] = url
            captured["headers"] = headers
            return _Resp()

    monkeypatch.setattr(mod.httpx, "AsyncClient", _Client)
    out = await mod.end_conversation("c123456", user={"uid": "u1"})
    assert out["ok"] is True
    assert captured["url"].endswith("/v2/conversations/c123456/end")
    assert captured["headers"]["x-api-key"] == "tv_test_dummy"


class _FakeCursor:
    def __init__(self, docs): self._docs = list(docs)
    def sort(self, *a, **k): return self
    def limit(self, *a, **k): return self
    def __aiter__(self): self._i = iter(self._docs); return self
    async def __anext__(self):
        try: return next(self._i)
        except StopIteration: raise StopAsyncIteration


class _FakeColl:
    def __init__(self): self.docs = []
    async def insert_one(self, doc):
        self.docs.append(doc); return type("R", (), {"inserted_id": "x"})()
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
    monkeypatch.setattr(mod, "tavus_sessions", fake)

    # Save one for u1 (metadata only — no media fields exist).
    out = await mod.save_session(
        mod.SessionLogIn(conversation_id="c1", languages=["no", "en"],
                         persona="Joyce", started_at="2026-12-14T10:00:00Z", reason="hangup"),
        user={"uid": "u1"},
    )
    assert out["id"].startswith("tlive-") and out["user_id"] == "u1" and "_id" not in out
    assert out["languages"] == ["no", "en"] and out["ended_at"]
    # No media keys ever stored.
    assert not any(k in out for k in ("audio", "video", "transcript", "media"))

    # u1 sees it; u2 does not (per-user isolation).
    r1 = await mod.list_sessions(user={"uid": "u1"})
    assert len(r1["sessions"]) == 1 and r1["sessions"][0]["persona"] == "Joyce"
    r2 = await mod.list_sessions(user={"uid": "u2"})
    assert r2["sessions"] == []

    # Delete wrong id → 404; right id → ok.
    with pytest.raises(Exception) as ei:
        await mod.delete_session("nope", user={"uid": "u1"})
    assert getattr(ei.value, "status_code", None) == 404
    ok = await mod.delete_session(out["id"], user={"uid": "u1"})
    assert ok["ok"] is True
