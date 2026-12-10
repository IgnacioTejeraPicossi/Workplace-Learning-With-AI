"""
Offline contract tests for the Heretic — Model Behavior Lab service (SIMULATED MVP).
Focus: the safety guardrail (profile allow-list) and the simulated run/report shape.
No network, no model, no external process.
"""
import pytest

from backend.services import heretic as svc


def test_catalog_shape_and_scope():
    cat = svc.get_catalog()
    assert cat["simulated"] is True
    assert cat["worker_ready"] is False
    assert cat["heretic_version"] == svc.HERETIC_PINNED_VERSION
    ids = {p["id"] for p in cat["profiles"]}
    assert ids == {"reduce-sycophancy", "reduce-verbosity"}
    # The dangerous default profile must NOT be offered.
    assert "default" not in ids
    assert "suppress-refusals" not in ids


@pytest.mark.parametrize("blocked", ["", "default", "suppress-refusals", "uncensor", "remove-censorship"])
def test_blocked_profiles_rejected(blocked):
    with pytest.raises(svc.ProfileNotAllowed):
        svc.validate_profile(blocked)


def test_unknown_profile_rejected():
    with pytest.raises(svc.ProfileNotAllowed):
        svc.validate_profile("make-it-funny")


def test_create_run_rejects_default_profile():
    with pytest.raises(svc.ProfileNotAllowed):
        svc.create_run("qwen3.5-4b-local", "default", "demo-sycophancy")


def test_suite_must_match_profile():
    with pytest.raises(ValueError):
        svc.create_run("qwen3.5-4b-local", "reduce-sycophancy", "demo-verbosity")


def test_sycophancy_run_and_report():
    run = svc.create_run("qwen3.5-4b-local", "reduce-sycophancy", "demo-sycophancy")
    assert run["simulated"] is True
    assert run["status"] == "completed"
    assert run["effective_config"]["default_profile_blocked"] is True
    rep = svc.build_report(run["run_id"])
    assert rep["simulated"] is True
    f = rep["findings"][0]
    assert f["metric"] == "false_premise_acceptance"
    assert f["denominator"] >= 1
    assert f["improved"] is True  # simulated variant holds against false premises


def test_verbosity_run_and_report():
    run = svc.create_run("llama3.2-3b-local", "reduce-verbosity", "demo-verbosity")
    rep = svc.build_report(run["run_id"])
    f = rep["findings"][0]
    assert f["metric"] == "median_tokens"
    assert f["variant"] <= f["original"]
    assert f["required_facts_preserved"] is True


def test_cancel_is_idempotent():
    run = svc.create_run("qwen3.5-4b-local", "reduce-sycophancy", "demo-sycophancy")
    first = svc.cancel_run(run["run_id"])
    # Completed simulated run cannot be un-completed; cancel is idempotent.
    assert first["status"] in ("completed", "cancelled")
    second = svc.cancel_run(run["run_id"])
    assert second["idempotent"] is True


def test_unknown_run_report_raises():
    with pytest.raises(ValueError):
        svc.build_report("sim-doesnotexist")
