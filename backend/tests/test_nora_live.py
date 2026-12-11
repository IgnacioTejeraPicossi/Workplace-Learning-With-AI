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
