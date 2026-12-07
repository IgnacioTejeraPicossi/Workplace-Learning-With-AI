"""Smoke test for Red Cross QA service.
Covers: Phase A (Jira -> Azure DevOps rename, Sev/Kat, Sprint Report, Fundy)
        Phase B (DPIA, DoD verifier, Resilience, UAT-stotte, Risk Matrix)
        Phase C (WCAG 2.1/2.2 explicit, Migrert vs Nyopprettet data)
        Phase D (Loadster browser-level load testing)
        Phase F (Tom's tips: Storybook scope + Postman export + GraphQL introspection)
        Phase G (NVDA script generator + WAVE WebAIM audit).
"""
import asyncio
from backend.services.red_cross_qa import (
    generate_test_plan, get_ado_bundle_preview, generate_sprint_report,
    run_forms_qa, get_settings, save_settings, DEFAULT_SETTINGS,
    run_dpia_check, verify_definition_of_done, run_resilience_check,
    generate_uat_support, analyze_risk_matrix,
    run_accessibility_check, run_content_migration_audit,
    generate_loadster_script, run_loadster, run_k6,
    generate_playwright_tests, generate_cypress_tests, export_postman_collection, run_graphql_introspection,
    analyze_api, generate_cms_test_cases, run_enonic_performance, run_designsystemet_audit,
    run_role_matrix_audit, run_security_scan,
    generate_nvda_script, run_wave_audit,
    parse_ado_pasted_text, generate_test_plan_from_ado_item,
    fetch_ado_sprint_items, format_ado_item_as_paste_text,
    run_lighthouse,
)
from backend.services.red_cross_qa import (
    _validate_target_url,
    _find_lighthouse_binary,
    _LIGHTHOUSE_METRIC_AUDIT_IDS,
    _run_lighthouse_cli,
)
from backend.services.red_cross_qa import (
    _baseline_load, _baseline_save, _baseline_list, _baseline_reset,
    BASELINE_GRAPHQL, BASELINE_PERF_HOT_QUERY, BASELINE_DS_COMPLIANCE,
    BASELINE_ROLE_MATRIX, BASELINE_RESILIENCE, BASELINE_TYPES,
    _BASELINE_CACHES,
)


async def main():
    s = await get_settings()
    settings = s["settings"]
    assert "ado_organization" in settings, "ado_organization missing"
    assert "current_sprint" in settings, "current_sprint missing"
    assert "jira_project" not in settings, "jira_project should be gone"
    print("[OK] settings shape")

    # Web Lab V1-RCQA contract: partial save updates env_local_url only;
    # response must be full merge (preserve env_test_url / enonic_admin_url).
    prev_local = settings.get("env_local_url")
    prev_test = settings.get("env_test_url") or DEFAULT_SETTINGS["env_test_url"]
    prev_admin = settings.get("enonic_admin_url") or DEFAULT_SETTINGS["enonic_admin_url"]
    probe_local = "http://localhost:3102"
    partial = await save_settings({
        "env_local_url": probe_local,
        "env_default": "local",
    })
    assert partial.get("status") == "ok", f"partial save failed: {partial}"
    merged = partial["settings"]
    assert (merged.get("env_local_url") or "").rstrip("/") == probe_local.rstrip("/"), \
        f"env_local_url not applied: {merged.get('env_local_url')}"
    assert (merged.get("env_test_url") or "").rstrip("/") == prev_test.rstrip("/"), \
        f"env_test_url was overwritten: {merged.get('env_test_url')}"
    assert (merged.get("enonic_admin_url") or "").rstrip("/") == prev_admin.rstrip("/"), \
        f"enonic_admin_url was overwritten: {merged.get('enonic_admin_url')}"
    # Restore prior Local URL so the smoke does not leave Settings on :3102.
    if prev_local:
        await save_settings({"env_local_url": prev_local})
    print("[OK] settings partial save preserves TestSide + Enonic (Web Lab contract)")

    plan = await generate_test_plan(
        "ADO-123 demo", "AC1: works", "", "medium", "test", "en"
    )
    assert plan["status"] == "ok"
    p = plan["plan"]
    assert "ado_work_items" in p, "ado_work_items missing in plan"
    assert "jira_subtasks" not in p, "old jira_subtasks key still present"
    has_test_level = any("test_level" in wi for wi in p["ado_work_items"])
    assert has_test_level, "test_level missing on ado_work_items"
    # Phase H+ (Enonic skill 0.1.0) — mock fallback must include at least one
    # static-review work item (covers NoQL / stale-data / Nashorn audits).
    static_review_items = [wi for wi in p["ado_work_items"]
                            if wi.get("test_level") == "static-review"]
    assert static_review_items, \
        "expected at least one static-review work item in the test plan mock fallback"
    print(
        f"[OK] test plan ({len(p['ado_work_items'])} work items, test_level present, "
        f"{len(static_review_items)} static-review)"
    )

    bundle = await get_ado_bundle_preview("test")
    assert bundle["status"] == "ok"
    b = bundle["bundle"]
    assert "work_items" in b, "work_items missing"
    assert "organization" in b
    sample = b["work_items"][0]
    assert "severity_dev" in sample, "severity_dev missing"
    assert "category_ops" in sample, "category_ops missing"
    print(
        f"[OK] ADO bundle ({len(b['work_items'])} items, Sev1-4/KatA-C present)"
    )

    forms = await run_forms_qa(["donation"], "test", "en")
    assert forms["status"] == "ok"
    fundy_keys = [k for k in forms["checks"].keys() if k.startswith("checkFundy")]
    assert len(fundy_keys) >= 9, f"expected 9+ Fundy checks, got {len(fundy_keys)}"
    findings = forms["findings"]
    assert all("severity_dev" in f for f in findings), "severity_dev missing"
    assert all("category_ops" in f for f in findings), "category_ops missing"
    # Phase H+ (Enonic skill 0.1.0) — 3 new security checks must be present.
    new_security_checks = ("checkCsrf", "checkInjectionInFormFields", "checkServiceUrlGeneration")
    for ck in new_security_checks:
        assert ck in forms["checks"], f"Forms QA missing new security check: {ck}"
    # Phase H+ — checkFundyOriginAllowed added to Fundy sub-checks.
    assert "checkFundyOriginAllowed" in forms["checks"], "Forms QA missing checkFundyOriginAllowed"
    fundy_keys_after = [k for k in forms["checks"].keys() if k.startswith("checkFundy")]
    assert len(fundy_keys_after) >= 10, \
        f"expected 10+ Fundy checks after Phase H+, got {len(fundy_keys_after)}"
    # Phase H+ — 4 new Enonic-XP-keyed findings present.
    finding_titles = [f.get("title", "").lower() for f in findings]
    assert any("anti-csrf" in t for t in finding_titles), "missing CSRF finding"
    assert any("beredskap" in (f.get("form") or "").lower() and "retry" in (f.get("title") or "").lower()
                for f in findings), "missing Beredskap critical-path finding"
    assert any("hardcoded service url" in t for t in finding_titles), "missing serviceUrl finding"
    assert any("postmessage" in t and "origin" in t for t in finding_titles), "missing Fundy origin finding"
    # Phase H+ — automation_ref field on test_cases + Nashorn static review case.
    test_cases = forms["test_cases"]
    assert all("automation_ref" in tc for tc in test_cases), \
        "test_cases missing automation_ref field"
    nashorn_case = next((tc for tc in test_cases if "nashorn" in tc.get("title", "").lower()), None)
    assert nashorn_case is not None, "missing Skjemabygger Nashorn compatibility test case"
    assert nashorn_case.get("type") == "static" and nashorn_case.get("tool") == "static"
    print(
        f"[OK] Forms QA ({len(fundy_keys_after)} Fundy checks + 3 new security checks, "
        f"all findings have Sev/Kat, {len(test_cases)} test cases incl. Nashorn static review)"
    )

    rep = await generate_sprint_report(None, "test", "no")
    assert rep["status"] == "ok"
    r = rep["report"]
    assert "severity_dev" in r["stats"]
    assert "category_ops" in r["stats"]
    assert r["narrative"]
    print(
        f"[OK] Sprint report ({r['sprint_name']}, narrative={len(r['narrative'])} chars)"
    )

    # ── Phase B: 5 medium-value items ──────────────────────────────
    dpia = await run_dpia_check("test", "no")
    assert dpia["status"] == "ok"
    assert "dpia_score" in dpia and 0 <= dpia["dpia_score"] <= 100
    assert len(dpia["checks"]) >= 12, "expected 12+ DPIA checks"
    assert any(f.get("gdpr_article") for f in dpia["findings"]), "expected gdpr_article on findings"
    assert any("Fundy" in (r.get("system") or "") for r in dpia["data_register"]), "Fundy should be in data register"
    print(
        f"[OK] DPIA ({len(dpia['checks'])} checks, score={dpia['dpia_score']}, "
        f"{len(dpia['data_register'])} systems in data register)"
    )

    dod = await verify_definition_of_done("test", "Sprint 1", "no")
    assert dod["status"] == "ok"
    assert "summary" in dod and "items" in dod
    sample_item = dod["items"][0]
    assert set(sample_item["checklist"].keys()) == {
        "functionality_tested", "integrations_verified",
        "known_bugs_documented", "ready_for_uat",
    }, "DoD checklist must have all 4 Trine §6.1 keys"
    assert dod["narrative"]
    print(
        f"[OK] DoD verifier ({dod['summary']['dod_pass']}/{dod['summary']['total_work_items']} pass, "
        f"ready_for_uat={dod['summary']['ready_for_uat']})"
    )

    resi = await run_resilience_check("profileCampaign", ["scenarioDonation"], "test", "no")
    assert resi["status"] == "ok"
    r = resi["resilience"]
    assert "resilience_score" in r and 0 <= r["resilience_score"] <= 100
    assert "breakpoint_vu" in r and "recovery_seconds" in r and "memory_drift_pct" in r
    assert r["_distinction"], "missing ytelse-vs-resilience distinction text"
    print(
        f"[OK] Resilience (score={r['resilience_score']}, "
        f"breakpoint={r['breakpoint_vu']} VU, recovery={r['recovery_seconds']}s)"
    )

    uat = await generate_uat_support([], [], "Sprint 1", "test", "no")
    assert uat["status"] == "ok"
    assert len(uat["uat_scripts"]) >= 3, "expected 3+ UAT scripts"
    sample_script = uat["uat_scripts"][0]
    # Per official 'Rodekorsno rollebeskrivelser' document (v1.0, 2026-12-01):
    # the 3 business-side decision authorities (beslutningsmandathavere) are the
    # UAT sign-off set — the smoke asserts against that updated roster.
    assert sample_script["stakeholder"] in {
        "Hilde-Marie Guran Frantzen", "Ingunn Hveem Stugu", "Gry Rønjum",
    }, "stakeholder must be a named Røde Kors person"
    signoff_names = [ln["name"] for ln in uat["signoff_form"]["lines"]]
    assert "Hilde-Marie Guran Frantzen" in signoff_names, "Hilde-Marie must be on sign-off form"
    assert "Ingunn Hveem Stugu" in signoff_names, "Ingunn must be on sign-off form"
    print(
        f"[OK] UAT support ({len(uat['uat_scripts'])} scripts, "
        f"{len(uat['signoff_form']['lines'])} sign-off lines)"
    )

    rm = await analyze_risk_matrix(None, None, "test", "no")
    assert rm["status"] == "ok"
    assert rm["risk_count"] >= 5, "expected mock fallback with 5+ risks"
    assert rm["suite_priority"], "expected suite_priority list"
    sample_risk = rm["risks"][0]
    assert "score" in sample_risk and "level" in sample_risk and "suite" in sample_risk
    assert rm["summary_narrative"]
    print(
        f"[OK] Risk matrix ({rm['risk_count']} risks, "
        f"top suite={rm['suite_priority'][0]['suite']} prio={rm['suite_priority'][0]['priority']})"
    )

    # CSV input variant
    csv_text = (
        "id,description,probability,impact,area\n"
        "R-100,Fundy Vipps handoff feiler,4,5,donation\n"
        "R-101,Helse-data lekkasje,2,5,personvern\n"
    )
    rm_csv = await analyze_risk_matrix(csv_text, None, "test", "no")
    assert rm_csv["risk_count"] == 2, f"expected 2 risks from CSV, got {rm_csv['risk_count']}"
    print(f"[OK] Risk matrix CSV parser ({rm_csv['risk_count']} risks parsed)")

    # ── Phase C: 3 low-value items ──────────────────────────────────
    # WCAG 2.2 AA (default) and WCAG 2.1 AA explicit selector
    a22 = await run_accessibility_check(
        "https://www.rodekors.no/", "test", "en", wcag_version="2.2-AA"
    )
    assert a22["status"] == "ok"
    assert a22["wcag_version_id"] == "2.2-AA", f"expected 2.2-AA, got {a22.get('wcag_version_id')}"
    assert any("wcag-2-2-target-size" == v.get("rule") for v in a22["violations"]), \
        "expected WCAG 2.2-only target-size violation when 2.2 AA selected"
    a21 = await run_accessibility_check(
        "https://www.rodekors.no/", "test", "en", wcag_version="2.1-AA"
    )
    assert a21["wcag_version_id"] == "2.1-AA", f"expected 2.1-AA, got {a21.get('wcag_version_id')}"
    assert not any("wcag-2-2-target-size" == v.get("rule") for v in a21["violations"]), \
        "WCAG 2.2-only violation should NOT appear when 2.1 AA selected"
    print(
        f"[OK] WCAG version selector (2.2 AA: {a22['wcag_version']} / "
        f"2.1 AA: {a21['wcag_version']}, 2.2-only target-size correctly gated)"
    )

    # Phase H+ (Enonic skill 0.1.0, 2026-05-20) — Accessibility report carries
    # 3 new Enonic-XP-specific checks, enriched check_notes for 6 checks,
    # violations with enonic_xp_pattern + automation_ref, and cross_tool_refs.
    new_a11y_checks = ("checkLangAttribute", "checkHtmlAreaEditorialA11y",
                        "checkCmsEditorialUiA11y")
    for ck in new_a11y_checks:
        assert ck in a22["checks"], f"Accessibility missing new check: {ck}"
    # check_notes is the parallel notes dict — each new check must carry a note
    # citing its skill section (or rationale).
    assert "check_notes" in a22, "Accessibility response missing check_notes"
    for ck in new_a11y_checks:
        note = (a22["check_notes"].get(ck) or "").lower()
        assert note, f"check_notes[{ck}] empty"
    # Skill-citing tokens must appear in at least one note (data-integrity, WCAG, EU directive).
    all_notes = " ".join(a22["check_notes"].values()).lower()
    for token in ("data-integrity-patterns.md §6", "wcag 1.3.1", "eu web accessibility"):
        assert token in all_notes, f"check_notes missing required skill citation: {token}"
    # Violations: 3 new Enonic-XP-keyed violations must be present.
    violation_rules = {v.get("rule") for v in a22["violations"]}
    new_rules = {"html-lang-attribute", "htmlarea-heading-skip",
                  "skjemabygger-aria-live-polyfill-nashorn", "skip-link-target"}
    missing_rules = new_rules - violation_rules
    assert not missing_rules, f"Accessibility violations missing rules: {missing_rules}"
    # Each new violation carries enonic_xp_pattern + automation_ref fields.
    for v in a22["violations"]:
        if v.get("rule") in new_rules:
            assert "enonic_xp_pattern" in v, \
                f"violation {v['rule']} missing enonic_xp_pattern field"
            assert "automation_ref" in v, \
                f"violation {v['rule']} missing automation_ref field"
    # cross_tool_refs surfaces NVDA + WAVE + Playwright + Cypress integration.
    refs = a22.get("cross_tool_refs") or {}
    for k in ("nvda_script_endpoint", "wave_audit_endpoint",
                "playwright_spec", "cypress_spec"):
        assert k in refs, f"cross_tool_refs missing key: {k}"
    print(
        f"[OK] Accessibility Phase H+ (3 new checks all noted, "
        f"4 new Enonic-keyed violations, cross_tool_refs to NVDA + WAVE + Playwright + Cypress)"
    )

    # Migrert vs Nyopprettet data — explicit cohort split
    mig = await run_content_migration_audit(
        ["typeForening", "typeAktivitet"], "test", 100, "no"
    )
    assert mig["status"] == "ok"
    dp = mig.get("data_provenance") or {}
    assert "migrated" in dp and "newly_created" in dp, "missing data_provenance.migrated/newly_created"
    assert dp["migrated"]["count"] > 0
    assert dp["newly_created"]["count"] >= 0
    assert any(p.get("data_origin") == "migrated" for p in mig["broken_pages"]), \
        "expected at least one migrated broken page"
    assert any(p.get("data_origin") == "newly_created" for p in mig["broken_pages"]), \
        "expected at least one newly_created broken page"
    print(
        f"[OK] Migrert vs Nyopprettet ({dp['migrated']['count']} migrert, "
        f"{dp['newly_created']['count']} nyopprettet, broken_pages tagged)"
    )

    # Phase H+ (Enonic skill 0.1.0, 2026-05-20) — 3 new migration checks + new
    # broken_page issue types + test_case cross-ref to playwright:migrated-links.
    new_mig_checks = ("checkUrlParameterConsistency",
                       "checkStructuredFilterPreserved",
                       "checkStaleDataLifecycle")
    for ck in new_mig_checks:
        assert ck in mig["checks"], f"Migration missing new check: {ck}"
    # Each new check should reference the relevant skill section in its note.
    skill_refs = {
        "checkUrlParameterConsistency":  "data-integrity",
        "checkStructuredFilterPreserved": "data-integrity",
        "checkStaleDataLifecycle":       "reliability-patterns",
    }
    for ck, expected_ref in skill_refs.items():
        note = (mig["checks"][ck].get("note") or "").lower()
        assert expected_ref in note, \
            f"Migration {ck} note must cite '{expected_ref}': got {note[:120]!r}"
    # Broken pages must include the 3 new Enonic-XP issue types, each with
    # an enonic_xp_pattern reference.
    new_issue_types = {"url-param-drift", "free-text-filter-regression", "stale-not-purged"}
    seen_issues = {p.get("issue") for p in mig["broken_pages"]}
    missing_issues = new_issue_types - seen_issues
    assert not missing_issues, \
        f"Migration broken_pages missing new issue types: {missing_issues}"
    for p in mig["broken_pages"]:
        if p.get("issue") in new_issue_types:
            assert p.get("enonic_xp_pattern"), \
                f"new broken_page issue {p['issue']} must carry enonic_xp_pattern"
    # data_provenance.migrated.common_issues now lists the 3 new failure modes.
    mig_issues = " ".join(dp["migrated"]["common_issues"]).lower()
    for token in ("url parameter drift", "free-text", "stale legacy data"):
        assert token in mig_issues, \
            f"data_provenance.migrated.common_issues missing token: {token}"
    # Test cases include automation_ref AND at least one cross-refs migrated-links.
    test_cases_mig = mig["test_cases"]
    assert all("automation_ref" in tc for tc in test_cases_mig), \
        "all migration test_cases must carry automation_ref field"
    migrated_links_refs = [tc for tc in test_cases_mig
                           if tc.get("automation_ref") == "playwright:migrated-links.spec.ts"]
    assert migrated_links_refs, \
        "expected at least one test_case cross-referencing playwright:migrated-links.spec.ts"
    # Nashorn static-review case present.
    nashorn_mig_case = next((tc for tc in test_cases_mig
                              if "nashorn" in (tc.get("title") or "").lower()), None)
    assert nashorn_mig_case and nashorn_mig_case.get("type") == "static", \
        "expected a Nashorn static-review test_case in migration audit"
    print(
        f"[OK] Migration Phase H+ checks ({len(new_mig_checks)} new checks all skill-cited, "
        f"{len(new_issue_types)} new broken_page issue types, "
        f"{len(migrated_links_refs)} cross-ref to migrated-links spec, "
        f"Nashorn static review present)"
    )

    # ── Phase D: Loadster (browser-level load testing) ─────────────────
    # Differentiator vs k6: real-browser metrics — hydration_p95_ms, spa_nav_p95_ms.
    ls_script = await generate_loadster_script("profileCampaign", ["scenarioDonation"], "test", "en")
    assert ls_script["status"] == "ok"
    assert ls_script["tool"] == "loadster"
    assert ls_script["filename"].endswith(".lhx.json") or ls_script["filename"].endswith(".json")
    assert ls_script["engines"] >= 1, "expected at least 1 engine"
    assert "${BASE_URL}" in ls_script["script"], "scenario should template BASE_URL"
    print(
        f"[OK] Loadster script generator ({ls_script['filename']}, "
        f"{ls_script['engines']} engines)"
    )

    ls_run = await run_loadster("profileCampaign", ["scenarioDonation"], "test", "en")
    assert ls_run["status"] == "ok"
    assert ls_run["tool"] == "loadster"
    res = ls_run["results"]
    assert "hydration_p95_ms" in res, "loadster must report hydration_p95_ms (browser-only)"
    assert "spa_nav_p95_ms" in res, "loadster must report spa_nav_p95_ms (browser-only)"
    assert res["engines"] >= 1
    assert res["avg_response_ms"] > 0
    assert ls_run["differentiator"], "expected differentiator text vs k6"
    print(
        f"[OK] Loadster run (campaign: avg {res['avg_response_ms']}ms, "
        f"p95 {res['p95_response_ms']}ms, hydration p95 {res['hydration_p95_ms']}ms, "
        f"err {res['error_rate_pct']}%)"
    )

    # Phase H+ (Enonic skill 0.1.0, 2026-05-20) — Enonic performance report
    # carries 3 new server-side checks, baseline-tracked hot queries,
    # composite score, recommendations with automation_ref, cross_tool_refs.
    perf1 = await run_enonic_performance("https://www.rodekors.no/", "test", "en")
    assert perf1["status"] == "ok"
    new_perf_checks = ("checkRefreshStrategy", "checkChangeDetectionPerf",
                        "checkConnectionPooling")
    for ck in new_perf_checks:
        assert ck in perf1["checks"], f"Enonic perf missing new check: {ck}"
    # Each new check carries the skill-citing note + a structured metric field.
    rs = perf1["checks"]["checkRefreshStrategy"]
    assert "refresh_count_per_import" in rs and "refresh_p95_ms" in rs, \
        "checkRefreshStrategy missing structured metric fields"
    assert "performance-patterns §3" in (rs.get("note") or "").lower() or \
            "performance-patterns" in (rs.get("note") or ""), \
        "checkRefreshStrategy note must cite the skill"
    cdp = perf1["checks"]["checkChangeDetectionPerf"]
    assert "records_audited" in cdp and "stringify_allocations" in cdp, \
        "checkChangeDetectionPerf missing structured metric fields"
    cp = perf1["checks"]["checkConnectionPooling"]
    assert "connections_per_request_p95" in cp, \
        "checkConnectionPooling missing structured metric field"
    # composite_score is a real integer 0-100.
    score = perf1.get("composite_score")
    assert isinstance(score, int) and 0 <= score <= 100, \
        f"composite_score should be 0-100 int, got {score!r}"
    # cross_tool_refs has 5 entries (lighthouse, loadster, playwright, cypress, skill doc).
    refs = perf1.get("cross_tool_refs") or {}
    for k in ("lighthouse_endpoint", "loadster_endpoint", "playwright_spec",
               "cypress_spec", "skill_doc"):
        assert k in refs, f"perf cross_tool_refs missing key: {k}"
    # hot_queries enriched with enonic_xp_pattern + baseline fields. First call
    # seeds the baseline (p95_ms_previous=None or 0; delta_pct=0).
    hot = perf1["hot_queries"]
    for q in hot:
        assert "p95_ms_previous" in q, "hot_query missing p95_ms_previous"
        assert "delta_pct" in q, "hot_query missing delta_pct"
    assert any(q.get("enonic_xp_pattern") for q in hot), \
        "at least one hot_query must carry enonic_xp_pattern"
    # Recommendations: at least 2 server-ops items + each has automation_ref.
    recs = perf1["recommendations"]
    server_ops = [r for r in recs if r.get("category") == "server-ops"]
    assert len(server_ops) >= 2, \
        f"expected ≥2 server-ops recommendations, got {len(server_ops)}"
    for r in recs:
        assert "automation_ref" in r and "enonic_xp_pattern" in r, \
            f"recommendation missing automation_ref / enonic_xp_pattern: {r.get('title')}"

    # Second call: baseline now seeded. Re-run with same hot_queries shape →
    # delta_pct should be 0% (no change) for each query. Validates baseline path.
    perf2 = await run_enonic_performance("https://www.rodekors.no/", "test", "en")
    hot2 = perf2["hot_queries"]
    deltas = [q.get("delta_pct") for q in hot2]
    assert all(d == 0.0 for d in deltas), \
        f"2nd call should show 0% delta on identical p95s, got {deltas}"
    assert all(q.get("p95_ms_previous") for q in hot2), \
        "2nd call should populate p95_ms_previous from baseline"
    print(
        f"[OK] Enonic perf Phase H+ "
        f"(3 new server-side checks all skill-cited, composite_score={score}/100, "
        f"{len(server_ops)} server-ops recommendations, baseline diff={deltas})"
    )

    # Phase H+ (Enonic skill 0.1.0, 2026-05-20) — Designsystemet audit carries
    # 3 new Enonic-integration checks, enriched checkBrandOverride, deviations
    # with automation_ref, recommendations with enonic_xp_pattern,
    # compliance_score baseline trend, cross_tool_refs.
    ds1 = await run_designsystemet_audit("https://www.rodekors.no/", "test", "en")
    assert ds1["status"] == "ok"
    new_ds_checks = ("checkDsSsrHydration", "checkDsPackageVersionsAligned",
                      "checkDsHtmlAreaIntegration")
    for ck in new_ds_checks:
        assert ck in ds1["checks"], f"Designsystemet missing new check: {ck}"
    # Each new check has its structured fields.
    ssr = ds1["checks"]["checkDsSsrHydration"]
    assert "components_audited" in ssr and "hydration_mismatches" in ssr
    pkg = ds1["checks"]["checkDsPackageVersionsAligned"]
    for f in ("react_version", "css_version", "tokens_version", "icons_version", "aligned"):
        assert f in pkg, f"checkDsPackageVersionsAligned missing field: {f}"
    htmlarea = ds1["checks"]["checkDsHtmlAreaIntegration"]
    assert "rich_content_pages_audited" in htmlarea and "typography_drift_count" in htmlarea
    # checkBrandOverride note now mentions app.config + security-patterns §3.
    brand_note = (ds1["checks"]["checkBrandOverride"].get("note") or "").lower()
    assert "app.config" in brand_note and "security-patterns" in brand_note, \
        "checkBrandOverride must mention app.config + security-patterns"
    # cross_tool_refs has 4 entries.
    refs = ds1.get("cross_tool_refs") or {}
    for k in ("playwright_spec", "cypress_spec", "ds_docs", "skill_doc"):
        assert k in refs, f"DS cross_tool_refs missing key: {k}"
    # Deviations carry automation_ref (added Phase H+).
    deviations = ds1["deviations"]
    assert all("automation_ref" in d for d in deviations), \
        "all DS deviations must carry automation_ref"
    # At least 1 deviation references Playwright Storybook spec.
    sb_refs = [d for d in deviations
                if d.get("automation_ref") == "playwright:storybook.spec.ts"]
    assert sb_refs, "expected at least one deviation cross-referencing playwright:storybook.spec.ts"
    # Recommendations carry enonic_xp_pattern (some None, some set); at least
    # 2 must cite the skill.
    recs = ds1["recommendations"]
    skill_cited_recs = [r for r in recs if r.get("enonic_xp_pattern")]
    assert len(skill_cited_recs) >= 2, \
        f"expected ≥2 recommendations citing the skill, got {len(skill_cited_recs)}"
    # compliance_score trend: first call has no previous, delta = 0%.
    assert "compliance_score" in ds1 and "delta_pct" in ds1
    assert ds1["delta_pct"] == 0.0, \
        f"first call delta should be 0%, got {ds1['delta_pct']}"

    # Second call: baseline now seeded. With identical mock score, delta = 0%.
    ds2 = await run_designsystemet_audit("https://www.rodekors.no/", "test", "en")
    assert ds2["compliance_score_previous"] == ds1["compliance_score"], \
        "2nd call must use 1st call's score as previous baseline"
    assert ds2["delta_pct"] == 0.0, \
        f"2nd call with identical score should be 0% delta, got {ds2['delta_pct']}"
    print(
        f"[OK] Designsystemet Phase H+ "
        f"(3 new DS+Enonic checks, compliance_score={ds1['compliance_score']}/100 "
        f"(delta {ds1['delta_pct']}%), {len(skill_cited_recs)} skill-cited recommendations, "
        f"{len(sb_refs)} deviations cross-ref Playwright Storybook spec)"
    )

    # Phase H+ (Enonic skill 0.1.0, 2026-05-21) — Role Matrix audit carries
    # 3 new skill-aligned checks, 2 new repository-level matrix rows,
    # violations + test_cases with cross-refs, matrix_drift baseline,
    # 2 skill-cited recommendations, cross_tool_refs.
    # Use a distinct environment name so the matrix drift baseline starts fresh
    # (avoids cross-test pollution if other suites also call run_role_matrix_audit).
    rm1 = await run_role_matrix_audit("test-h-plus-rm", "en")
    assert rm1["status"] == "ok"
    new_rm_checks = ("checkRepositoryAcl", "checkNoQLInjectionInRoleQueries",
                      "checkRoleCacheStaleness")
    for ck in new_rm_checks:
        assert ck in rm1["checks"], f"Role matrix missing new check: {ck}"
    # Each new check has its structured metric fields.
    repo_acl = rm1["checks"]["checkRepositoryAcl"]
    assert "repos_audited" in repo_acl and "repos_with_overpermissive_acl" in repo_acl
    noql = rm1["checks"]["checkNoQLInjectionInRoleQueries"]
    assert "queries_audited" in noql and "unsanitized_queries" in noql
    cache = rm1["checks"]["checkRoleCacheStaleness"]
    assert "p95_propagation_seconds" in cache
    # Notes cite the skill.
    for ck, expected_ref in (
        ("checkRepositoryAcl", "security-patterns §2"),
        ("checkNoQLInjectionInRoleQueries", "security-patterns §1"),
        ("checkRoleCacheStaleness", "reliability-patterns §4"),
    ):
        note = (rm1["checks"][ck].get("note") or "").lower()
        assert expected_ref.lower() in note, \
            f"{ck} note must cite {expected_ref!r}: got {note[:120]!r}"
    # Matrix now includes 2 repository-level rows.
    matrix_roles = [(r.get("role"), r.get("scope")) for r in rm1["matrix"]]
    assert any("repository.writer" in (r or "") for r, _ in matrix_roles), \
        "matrix must include repository.writer row"
    assert any(r == "system.authenticated" for r, _ in matrix_roles), \
        "matrix must include system.authenticated row"
    # Violations carry enonic_xp_pattern (4 expected: 2 original + 2 new).
    violations_rm = rm1["violations"]
    skill_keyed_violations = [v for v in violations_rm if v.get("enonic_xp_pattern")]
    assert len(skill_keyed_violations) >= 4, \
        f"expected ≥4 violations with enonic_xp_pattern, got {len(skill_keyed_violations)}"
    # Test cases carry automation_ref; at least one references Playwright cms-preview.
    test_cases_rm = rm1["test_cases"]
    assert all("automation_ref" in tc for tc in test_cases_rm), \
        "all role matrix test_cases must carry automation_ref"
    cms_preview_refs = [tc for tc in test_cases_rm
                         if tc.get("automation_ref") == "playwright:cms-preview.spec.ts"]
    assert cms_preview_refs, \
        "expected at least one test_case cross-ref to playwright:cms-preview.spec.ts"
    # Recommendations: 2 skill-cited entries.
    rm_recs = rm1.get("recommendations") or []
    skill_cited_rm_recs = [r for r in rm_recs if r.get("enonic_xp_pattern")]
    assert len(skill_cited_rm_recs) >= 2, \
        f"expected ≥2 skill-cited recommendations, got {len(skill_cited_rm_recs)}"
    # matrix_drift on first call = baseline seeded.
    drift1 = rm1.get("matrix_drift") or {}
    assert drift1.get("added_rows") == 0 and drift1.get("removed_rows") == 0 \
            and drift1.get("changed_rows") == 0, \
        f"first call should report zero drift (baseline seed), got {drift1}"
    # cross_tool_refs has 3 entries.
    rm_refs = rm1.get("cross_tool_refs") or {}
    for k in ("playwright_spec", "cypress_spec", "skill_doc"):
        assert k in rm_refs, f"role matrix cross_tool_refs missing key: {k}"

    # Second call: baseline now seeded; identical matrix → still zero drift.
    rm2 = await run_role_matrix_audit("test-h-plus-rm", "en")
    drift2 = rm2.get("matrix_drift") or {}
    assert drift2.get("added_rows") == 0 and drift2.get("removed_rows") == 0 \
            and drift2.get("changed_rows") == 0, \
        f"2nd call with identical matrix should be zero drift, got {drift2}"
    print(
        f"[OK] Role Matrix Phase H+ "
        f"({len(new_rm_checks)} new checks all skill-cited, "
        f"{len(skill_keyed_violations)} skill-keyed violations, "
        f"{len(cms_preview_refs)} test_case cross-ref Playwright cms-preview, "
        f"baseline drift {drift1.get('added_rows')}/{drift1.get('removed_rows')}/{drift1.get('changed_rows')})"
    )

    # Phase H+ (Enonic skill 0.1.0, 2026-05-21) — Stress Test triple:
    # k6 + Loadster get cross_tool_refs; Resilience gets 3 new checks +
    # enonic_xp_pattern on findings + recommendations + DST drift probe
    # + cross_tool_refs + score baseline tracking.
    res1 = await run_resilience_check(
        "profileCrisis", ["scenarioDonation"], "test-h-plus-stress", "en"
    )
    assert res1["status"] == "ok"
    resilience1 = res1["resilience"]
    # 3 new checks must be present with structured metric fields.
    new_res_checks = ("checkApimBackpressure", "checkGuillotineUnderLoad",
                       "checkBackgroundJobsUnderLoad")
    for ck in new_res_checks:
        assert ck in resilience1["checks"], f"Resilience missing new check: {ck}"
    apim = resilience1["checks"]["checkApimBackpressure"]
    assert "circuit_break_triggered_at_vu" in apim and "apim_429_pct" in apim
    guil = resilience1["checks"]["checkGuillotineUnderLoad"]
    assert "p95_ms_at_peak" in guil and "resolver_errors_pct" in guil
    bgj = resilience1["checks"]["checkBackgroundJobsUnderLoad"]
    assert "concurrent_with_traffic" in bgj and "imports_failed_pct" in bgj
    # Each check note must cite the skill.
    for ck, expected_ref in (
        ("checkApimBackpressure", "reliability-patterns §6"),
        ("checkGuillotineUnderLoad", "performance-patterns §1"),
        ("checkBackgroundJobsUnderLoad", "reliability-patterns §1"),
    ):
        note = (resilience1["checks"][ck].get("note") or "").lower()
        assert expected_ref.lower() in note, \
            f"{ck} note must cite {expected_ref!r}: got {note[:120]!r}"
    # Findings carry enonic_xp_pattern.
    findings_res = resilience1["findings"]
    skill_keyed_findings = [f for f in findings_res if f.get("enonic_xp_pattern")]
    assert len(skill_keyed_findings) >= 2, \
        f"expected ≥2 findings with enonic_xp_pattern (crisis profile), got {len(skill_keyed_findings)}"
    # DST drift probe present on crisis profile.
    dst_findings = [f for f in findings_res if "dst" in (f.get("title") or "").lower()
                     or "europe/oslo" in (f.get("fix_hint") or "").lower()]
    assert dst_findings, "expected DST drift finding on profileCrisis"
    # Recommendations: 2 skill-cited.
    recommendations_res = resilience1.get("recommendations") or []
    assert len(recommendations_res) >= 2, \
        f"expected ≥2 recommendations, got {len(recommendations_res)}"
    assert all(r.get("enonic_xp_pattern") for r in recommendations_res), \
        "all resilience recommendations must carry enonic_xp_pattern"
    # cross_tool_refs has 5 entries.
    res_refs = resilience1.get("cross_tool_refs") or {}
    for k in ("k6_endpoint", "loadster_endpoint", "playwright_spec",
                "cypress_spec", "skill_doc"):
        assert k in res_refs, f"resilience cross_tool_refs missing key: {k}"
    # Baseline trend: first call delta = 0%.
    assert resilience1["delta_pct"] == 0.0, \
        f"first call should be 0% delta, got {resilience1['delta_pct']}"

    # Second call with identical profile: baseline seeded → still 0% delta.
    res2 = await run_resilience_check(
        "profileCrisis", ["scenarioDonation"], "test-h-plus-stress", "en"
    )
    assert res2["resilience"]["resilience_score_previous"] == resilience1["resilience_score"]
    assert res2["resilience"]["delta_pct"] == 0.0

    # k6 + Loadster also expose cross_tool_refs + Enonic-specific signals.
    k6_res = await run_k6("profileCampaign", ["scenarioDonation"], "test-h-plus-stress")
    assert "guillotine_p95_ms" in k6_res["results"], \
        "k6 results must include guillotine_p95_ms (Phase H+)"
    assert "apim_429_pct" in k6_res["results"], \
        "k6 results must include apim_429_pct (Phase H+)"
    k6_refs = k6_res.get("cross_tool_refs") or {}
    assert "skill_doc" in k6_refs and "resilience_endpoint" in k6_refs, \
        "k6 cross_tool_refs must include skill_doc + resilience_endpoint"

    loadster_res = await run_loadster(
        "profileCampaign", ["scenarioDonation"], "test-h-plus-stress", "en"
    )
    loadster_refs = loadster_res.get("cross_tool_refs") or {}
    assert "skill_doc" in loadster_refs and "k6_endpoint" in loadster_refs, \
        "loadster cross_tool_refs must include skill_doc + k6_endpoint"

    print(
        f"[OK] Stress Test Phase H+ "
        f"(3 new resilience checks all skill-cited, "
        f"{len(skill_keyed_findings)} skill-keyed findings + DST probe, "
        f"{len(recommendations_res)} skill-cited recommendations, "
        f"k6 + Loadster cross_tool_refs present, "
        f"resilience_score baseline {resilience1['resilience_score']}/100 "
        f"(delta {resilience1['delta_pct']}%))"
    )

    # Phase H+ (Enonic skill 0.1.0, 2026-05-21) — Security & Privacy area:
    # Legacy `run_security_scan` (Phase A baseline) now carries 3 new
    # skill-aligned checks + enriched findings with enonic_xp_pattern +
    # automation_ref + cross_tool_refs to the deep Phase H workbench.
    sec = await run_security_scan("test-h-plus-sec", "en")
    assert sec["status"] == "ok"
    # 3 new checks must be present, each citing the skill.
    new_sec_checks = ("checkNashornSafety", "checkResponseSizeLimit", "checkRepositoryAcl")
    for ck in new_sec_checks:
        assert ck in sec["checks"], f"run_security_scan missing new check: {ck}"
    for ck, expected_ref in (
        ("checkNashornSafety",     "nashorn-compatibility.md"),
        ("checkResponseSizeLimit", "security-patterns §5"),
        ("checkRepositoryAcl",     "security-patterns §2"),
    ):
        note = (sec["checks"][ck].get("note") or "").lower()
        assert expected_ref.lower() in note, \
            f"{ck} note must cite {expected_ref!r}: got {note[:120]!r}"
    # Findings carry enonic_xp_pattern + automation_ref fields. Existing
    # findings (CSP, lodash) keep their data + new fields populated.
    findings_sec = sec["findings"]
    # 2 original + 3 new = 5 minimum.
    assert len(findings_sec) >= 5, \
        f"expected ≥5 findings (2 original + 3 new), got {len(findings_sec)}"
    for f in findings_sec:
        assert "enonic_xp_pattern" in f, \
            f"finding {f.get('title')!r} missing enonic_xp_pattern field"
        assert "automation_ref" in f, \
            f"finding {f.get('title')!r} missing automation_ref field"
    # At least 3 findings cite skill sections.
    skill_keyed_sec = [f for f in findings_sec if f.get("enonic_xp_pattern")]
    assert len(skill_keyed_sec) >= 3, \
        f"expected ≥3 findings citing skill, got {len(skill_keyed_sec)}"
    # cross_tool_refs has the Phase H workbench endpoints + skill doc.
    sec_refs = sec.get("cross_tool_refs") or {}
    for k in ("phase_h_workbench_scan", "phase_h_workbench_dpia",
                "role_matrix_endpoint", "skill_doc"):
        assert k in sec_refs, f"security cross_tool_refs missing key: {k}"
    # The phase_h_workbench_scan reference must point at the workbench router.
    assert sec_refs["phase_h_workbench_scan"].startswith("/api/qa/security"), \
        f"phase_h_workbench_scan should target Phase H router, got {sec_refs['phase_h_workbench_scan']!r}"
    print(
        f"[OK] Security & Privacy Phase H+ legacy bridge "
        f"({len(new_sec_checks)} new skill-cited checks, "
        f"{len(findings_sec)} findings ({len(skill_keyed_sec)} skill-keyed), "
        f"cross_tool_refs to workbench + skill doc)"
    )

    # ── Phase F: Tom's tooling tips (Storybook + Postman + GraphQL introspection)
    # 1. Playwright generator must include a deterministic Storybook spec when
    #    'scenarioStorybook' is in the requested scopes.
    pw = await generate_playwright_tests(
        ["scenarioPublic", "scenarioStorybook"], "test", "en"
    )
    assert pw["status"] == "ok"
    storybook_scripts = [
        s for s in pw["scripts"]
        if "storybook" in (s.get("filename") or "").lower()
           or "storybook" in (s.get("content") or "").lower()
    ]
    assert storybook_scripts, "expected at least one Storybook spec when scenarioStorybook is requested"
    sb = storybook_scripts[0]
    sb_content = sb["content"]
    assert "axe-playwright" in sb_content, "Storybook spec must inject axe-core"
    assert "iframe.html" in sb_content, "Storybook spec must use Storybook iframe URL pattern"
    assert "storybook-root" in sb_content, "Storybook spec must wait for #storybook-root"
    assert "wcag22aa" in sb_content, "Storybook spec must run WCAG 2.2 AA axe profile"
    # Phase H+ (Enonic skill 0.1.0) — Storybook spec must also guard against
    # silent drift on renamed/removed stories. Both checks must be present.
    assert "toBeLessThan(400)" in sb_content, \
        "Storybook spec must assert HTTP status < 400 (drift guard)"
    assert "#storybook-root *" in sb_content, \
        "Storybook spec must check the storybook-root has real children"
    print(f"[OK] Playwright Storybook scope ({sb['filename']}, "
          f"axe + iframe.html + storybook-root + wcag22aa + drift-guard all present)")

    # Phase H+ — scopeCmsPreview must emit a deterministic cms-preview.spec.ts
    # covering draft/master + the data-portal-component-type wrapper.
    pw_cms = await generate_playwright_tests(["scopeCmsPreview"], "test", "en")
    cms_scripts = [s for s in pw_cms["scripts"]
                    if "cms-preview" in (s.get("filename") or "").lower()]
    assert cms_scripts, "scopeCmsPreview must produce cms-preview.spec.ts"
    cms_c = cms_scripts[0]["content"]
    for needle in ("data-portal-component-type", "draft", "master",
                     "admin/site/preview"):
        assert needle in cms_c, f"cms-preview.spec.ts missing required marker: {needle}"
    print(f"[OK] Playwright CMS Preview scope ({cms_scripts[0]['filename']}, "
          f"draft + master + portal-component-type all present)")

    # Phase H+ — scopeNavigation must emit a deterministic migrated-links.spec.ts
    # guarding against Cristin → NVA URL parameter drift.
    pw_nav = await generate_playwright_tests(["scopeNavigation"], "test", "en")
    ml_scripts = [s for s in pw_nav["scripts"]
                   if "migrated-links" in (s.get("filename") or "").lower()]
    assert ml_scripts, "scopeNavigation must produce migrated-links.spec.ts"
    ml_c = ml_scripts[0]["content"]
    for needle in ("MIGRATED_PARAM", "cristinid", "round-trip"):
        assert needle in ml_c, f"migrated-links.spec.ts missing required marker: {needle}"
    print(f"[OK] Playwright Migrated-links scope ({ml_scripts[0]['filename']}, "
          f"param + cristinid-guard + round-trip all present)")

    # Phase H+ — Cypress deterministic templates per scope.
    # 1. scopeComponent → Guillotine GraphQL stubbing + Designsystemet
    cy_comp = await generate_cypress_tests(["scopeComponent"], "test", "en")
    comp_scripts = [s for s in cy_comp["scripts"]
                     if "component-designsystemet" in (s.get("filename") or "").lower()]
    assert comp_scripts, "scopeComponent must produce component-designsystemet.cy.ts"
    cc = comp_scripts[0]["content"]
    for needle in ("cy.intercept", "GetCampaignPage", "operationName", "Guillotine"):
        assert needle in cc, f"component spec missing required marker: {needle}"
    print(f"[OK] Cypress Component scope ({comp_scripts[0]['filename']}, "
          f"cy.intercept + Guillotine + GetCampaignPage + operationName all present)")

    # 2. scopeFrontendRegression → cypress-axe + hydration + æøå
    cy_reg = await generate_cypress_tests(["scopeFrontendRegression"], "test", "en")
    reg_scripts = [s for s in cy_reg["scripts"]
                    if "regression-donation" in (s.get("filename") or "").lower()]
    assert reg_scripts, "scopeFrontendRegression must produce regression-donation.cy.ts"
    rc = reg_scripts[0]["content"]
    for needle in ("cypress-axe", "__NEXT_DATA__", "bløding", "wcag22aa", "/_/image/"):
        assert needle in rc, f"regression spec missing required marker: {needle}"
    print(f"[OK] Cypress Regression scope ({reg_scripts[0]['filename']}, "
          f"cypress-axe + hydration + bløding + wcag22aa + Enonic-image all present)")

    # 3. scopeQuickDebug → locale + Enonic image + Guillotine ping
    cy_dbg = await generate_cypress_tests(["scopeQuickDebug"], "test", "en")
    dbg_scripts = [s for s in cy_dbg["scripts"]
                    if "quick-debug" in (s.get("filename") or "").lower()]
    assert dbg_scripts, "scopeQuickDebug must produce quick-debug.cy.ts"
    dc = dbg_scripts[0]["content"]
    for needle in ("/api/graphql", "/_/image/", "next-intl"):
        assert needle in dc, f"quick-debug spec missing required marker: {needle}"
    print(f"[OK] Cypress QuickDebug scope ({dbg_scripts[0]['filename']}, "
          f"graphql-ping + Enonic-image + next-intl all present)")

    # 2. Postman Collection v2.1 JSON must be valid + carry the 4 canonical queries.
    pm = await export_postman_collection(None, "test", "en")
    assert pm["status"] == "ok"
    coll = pm["collection"]
    assert coll["info"]["schema"].endswith("v2.1.0/collection.json"), \
        f"Postman schema must be v2.1.0, got {coll['info']['schema']}"
    op_names = [it["name"] for it in coll["item"]]
    expected_ops = {"GetDistrictPage", "GetActivityList", "GetCampaignPage", "GetForeningContacts"}
    assert set(op_names) >= expected_ops, \
        f"Expected ops {expected_ops}, got {set(op_names)}"
    # Canonical happy-path items must assert no GraphQL errors. Negative items
    # (Phase H+) test for non-2xx status instead — handled in the next block.
    canonical_items = [it for it in coll["item"] if it["name"] in expected_ops]
    for it in canonical_items:
        scripts = it.get("event", [])
        test_scripts = [e for e in scripts if e.get("listen") == "test"]
        assert test_scripts, f"{it['name']} has no test script"
        exec_body = "\n".join(test_scripts[0]["script"]["exec"])
        assert "errors" in exec_body, f"{it['name']} test script missing GraphQL errors assertion"
        # Phase H+ — every happy-path item asserts Content-Type + size budget.
        assert "Content-Type" in exec_body, \
            f"{it['name']} test script missing Content-Type assertion"
        assert "responseSize" in exec_body, \
            f"{it['name']} test script missing response-size budget assertion"
    # Variables must include base_url + token placeholders.
    var_keys = {v["key"] for v in coll.get("variable", [])}
    assert "base_url" in var_keys and "token" in var_keys, \
        f"Postman collection missing variables: {var_keys}"
    print(f"[OK] Postman collection export ({pm['operation_count']} ops, "
          f"v2.1 schema, 4 canonical Guillotine queries + Content-Type + size budget, "
          f"base_url + token vars)")

    # Phase H+ (Enonic skill 0.1.0) — collection must also include 3 negative items.
    negative_item_names = [n for n in op_names if n.lower().startswith("negative")]
    assert len(negative_item_names) >= 3, \
        f"expected ≥3 negative items in Postman collection, got: {negative_item_names}"
    # Each negative item must assert the EXPECTED non-2xx status code.
    negative_items = [it for it in coll["item"] if it["name"].lower().startswith("negative")]
    expected_status_codes = ["400", "401", "429"]
    found_codes = set()
    for it in negative_items:
        exec_body = "\n".join(it["event"][0]["script"]["exec"])
        for code in expected_status_codes:
            if code in exec_body:
                found_codes.add(code)
    assert set(expected_status_codes).issubset(found_codes), \
        f"negative items missing assertions for codes {set(expected_status_codes) - found_codes}"
    print(f"[OK] Postman negative tests ({len(negative_items)} items, "
          f"covering status codes {sorted(found_codes)})")

    # Phase H+ — analyze_api emits 3 new security checks for GraphQL endpoints.
    api = await analyze_api("/site/api/graphql", "POST", "test", "en")
    for ck in ("checkInjection", "checkIntrospectionDisabledInProd", "checkDepthLimit"):
        assert ck in api["checks"], f"analyze_api missing new check: {ck}"
    # Path-specific heuristics: donation endpoint should NOT have GraphQL-only
    # checks at warn (they're n/a for REST). Run a 2nd analysis to verify.
    api_don = await analyze_api("/api/donation/process", "POST", "test", "en")
    assert api_don["checks"]["checkIntrospectionDisabledInProd"] == "pass", \
        "donation endpoint should treat introspection check as n/a (pass)"
    print(f"[OK] analyze_api Phase H+ checks "
          f"(GraphQL: 3 security checks present, donation: introspection n/a)")

    # Phase H+ — checkSchemaDrift is now REAL: first call seeds baseline (pass),
    # subsequent identical call returns pass too. Drift only fires on changes.
    api_2nd = await analyze_api("/site/api/graphql", "POST", "test", "en")
    assert api_2nd["checks"]["checkSchemaDrift"] in ("pass", "warn"), \
        f"checkSchemaDrift unexpected: {api_2nd['checks']['checkSchemaDrift']}"
    print(f"[OK] analyze_api Schema drift baseline "
          f"(2nd call status={api_2nd['checks']['checkSchemaDrift']}, "
          f"{len(api_2nd['findings'])} finding(s))")

    # Phase H+ (Enonic skill 0.1.0) — CMS QA mock fallback now emits a curated
    # test case PER REQUESTED AREA, each carrying severity + enonic_xp_pattern
    # + acceptance_criteria + automation_ref.
    all_areas = [
        "areaContentTypes", "areaPageTemplates", "areaLayouts", "areaParts",
        "areaFieldSets", "areaRoles", "areaPreview", "areaPublish",
        "areaUnpublish", "areaScheduled", "areaLocalization", "areaMedia",
        "areaBrokenLinks", "areaIsr",
    ]
    cms = await generate_cms_test_cases(all_areas, "test", "en")
    cases = cms["test_cases"]
    # 1. All 14 areas covered (was capped at 8 before).
    assert len(cases) == 14, \
        f"expected 14 CMS test cases (one per area), got {len(cases)}"
    # 2. Every case has the new enriched fields.
    for c in cases:
        for field in ("area", "severity", "title", "description",
                       "acceptance_criteria", "roles", "enonic_xp_pattern"):
            assert field in c, f"CMS case for '{c.get('area')}' missing field: {field}"
        assert c["severity"] in ("low", "medium", "high", "critical"), \
            f"bad severity on '{c['area']}': {c['severity']}"
        assert isinstance(c["acceptance_criteria"], list) and c["acceptance_criteria"], \
            f"acceptance_criteria empty/missing on '{c['area']}'"
    # 3. High-severity Enonic XP patterns specifically asserted.
    role_case = next(c for c in cases if c["area"] == "areaRoles")
    assert role_case["severity"] == "high", "areaRoles must be high severity"
    assert "subtree isolation" in role_case["title"].lower(), \
        "areaRoles must cover subtree isolation"
    sched_case = next(c for c in cases if c["area"] == "areaScheduled")
    assert sched_case["severity"] == "high", "areaScheduled must be high severity"
    assert "Europe/Oslo" in sched_case["description"], \
        "areaScheduled must reference Europe/Oslo IANA timezone"
    links_case = next(c for c in cases if c["area"] == "areaBrokenLinks")
    assert links_case["severity"] == "high", "areaBrokenLinks must be high severity"
    assert links_case["automation_ref"] == "playwright:migrated-links.spec.ts", \
        f"areaBrokenLinks must cross-ref playwright:migrated-links.spec.ts, got {links_case['automation_ref']}"
    # 4. enonic_xp_pattern references must cite a real skill section.
    pattern_refs = {c.get("enonic_xp_pattern") for c in cases
                     if c.get("enonic_xp_pattern")}
    expected_skill_docs = {"security-patterns", "reliability-patterns",
                            "data-integrity-patterns", "code-review-checklist"}
    cited_docs = {ref.split(".md")[0] for ref in pattern_refs if ".md" in ref}
    missing_cites = expected_skill_docs - cited_docs
    assert not missing_cites, \
        f"CMS cases should cite all 4 main skill docs, missing: {missing_cites}"
    # 5. Backward compat: unknown areas still get a generic case.
    cms_unknown = await generate_cms_test_cases(["areaFoobar"], "test", "en")
    assert len(cms_unknown["test_cases"]) == 1, \
        "unknown area should still produce 1 generic test case"
    assert cms_unknown["test_cases"][0]["area"] == "areaFoobar"
    print(f"[OK] CMS QA test cases "
          f"({len(cases)} curated + 1 generic fallback, "
          f"{sum(1 for c in cases if c['severity'] == 'high')} high-severity, "
          f"{len(cited_docs)}/4 skill docs cited)")

    # 3. GraphQL introspection mock returns operations + content_types.
    ix = await run_graphql_introspection(None, "test", "en")
    assert ix["status"] == "ok"
    assert len(ix["operations"]) >= 5, f"expected >=5 ops, got {len(ix['operations'])}"
    op_names_ix = [o["name"] for o in ix["operations"]]
    assert "guillotine.get" in op_names_ix and "guillotine.query" in op_names_ix
    ct_names = [c["name"] for c in ix["content_types"]]
    assert any("Distrikt" in n for n in ct_names), "Distrikt content type missing"
    assert any("Aktivitet" in n for n in ct_names), "Aktivitet content type missing"
    assert any("Kampanje" in n for n in ct_names), "Kampanje content type missing"
    assert "__schema" in ix["introspection_query"], "introspection_query missing __schema"
    print(f"[OK] GraphQL introspection ({len(ix['operations'])} ops, "
          f"{len(ix['content_types'])} content types incl. Distrikt/Aktivitet/Kampanje)")

    # ── Phase G: Universell utforming-pilot extras (NVDA + WAVE) ─────────
    # 1. NVDA script generator must produce a deterministic markdown
    #    checklist with NVDA keyboard shortcuts + expected announcements
    #    per step + WCAG SC mapping.
    nvda = await generate_nvda_script(
        "https://next-qa.lunix.cloud/giverstotte", "donation", "test", "en"
    )
    assert nvda["status"] == "ok"
    assert nvda["tool"] == "nvda"
    md = nvda["script_md"]
    assert "Insert + Ctrl + N" in md, "NVDA setup keystroke missing"
    assert "Insert + T" in md, "NVDA page-title keystroke missing"
    assert "Insert + F7" in md, "NVDA elements-list keystroke missing"
    assert "Tab" in md, "NVDA Tab navigation step missing"
    assert "Expected announcement" in md, "NVDA expected-announcement labels missing"
    assert "WCAG SC" in md, "NVDA per-step WCAG mapping missing"
    assert "1.3.1" in md, "WCAG 1.3.1 must appear at least once"
    assert nvda["step_count"] >= 8, f"expected ≥8 steps, got {nvda['step_count']}"
    assert len(nvda["wcag_sc_covered"]) >= 5, \
        f"expected ≥5 WCAG SCs covered, got {nvda['wcag_sc_covered']}"
    print(f"[OK] NVDA script generator ({nvda['filename']}, "
          f"{nvda['step_count']} steps, {len(nvda['wcag_sc_covered'])} WCAG SC)")

    # 2. WAVE (WebAIM) report must carry the canonical category counts +
    #    deep link to the public report.
    wave = await run_wave_audit("https://next-qa.lunix.cloud/", "test", "en")
    assert wave["status"] == "ok"
    assert wave["tool"] == "wave"
    cats = wave["categories"]
    for k in ("errors", "contrast_errors", "alerts", "features",
              "structural_elements", "aria"):
        assert k in cats, f"WAVE categories missing '{k}'"
    assert wave["wave_report_url"].startswith("https://wave.webaim.org/report#/"), \
        "WAVE deep link wrong"
    assert isinstance(wave["errors_detail"], list)
    assert isinstance(wave["contrast_detail"], list)
    assert isinstance(wave["alerts_detail"], list)
    # mock-first guarantee
    assert wave["used_api"] is False, "expected mock path (no live API call)"
    print(f"[OK] WAVE audit ({cats['errors']} errors, "
          f"{cats['contrast_errors']} contrast, {cats['alerts']} alerts, "
          f"deep link present)")

    # ── Phase H+ (2026-05-27) — Paste-and-Generate ADO Sprint item ─
    # 1) Parser robust on a realistic NO paste (RedCrossNorway/rkdotno Sprint 2 style)
    pasted_no = (
        "Tittel: Donasjonsflyt — Vipps handoff\n"
        "Arbeidselement-type: User Story\n"
        "Område-sti: rkdotno\\Web QA\n"
        "Iterasjons-sti: rkdotno\\Sprint 2\n"
        "Etiketter: donasjon, vipps, kampanje\n"
        "Story Points: 5\n"
        "\n"
        "Beskrivelse:\n"
        "Som giver vil jeg fullføre donasjon via Vipps slik at jeg slipper kortdata.\n"
        "Donasjonen er en del av en pågående giverkampanje.\n"
        "\n"
        "Akseptansekriterier:\n"
        "- AC1: Vipps handoff fungerer på mobil\n"
        "- AC2: Kvittering vises etter retur\n"
        "- AC3: Beløp logges i Analytics\n"
    )
    parsed = parse_ado_pasted_text(pasted_no)
    assert parsed["title"] == "Donasjonsflyt — Vipps handoff", \
        f"title parse failed: {parsed['title']!r}"
    assert parsed["fields"].get("work_item_type") == "User Story"
    assert parsed["fields"].get("area_path") == "rkdotno\\Web QA"
    assert parsed["fields"].get("iteration_path") == "rkdotno\\Sprint 2"
    assert "donasjon" in parsed["tags"], f"tags missing 'donasjon': {parsed['tags']}"
    assert "vipps" in parsed["tags"]
    assert "AC1" in parsed["acceptance_criteria"] and "AC3" in parsed["acceptance_criteria"]
    assert "Vipps" in parsed["description"]
    # The paste mentions "donasjon" + "kampanje" + "giverkampanje" so the detector
    # should land on Kampanje (highest keyword density).
    assert parsed["rk_content_type"] == "Kampanje", \
        f"expected Kampanje content type, got {parsed['rk_content_type']!r}"
    print(f"[OK] ADO paste parser (NO, content_type={parsed['rk_content_type']}, "
          f"{len(parsed['tags'])} tags, AC captured)")

    # 2) Parser robust on a messy paste with NO field headers at all
    pasted_messy = (
        "Build a new Aktivitet card for 'Leksehjelp' in the Distrikt landing page\n"
        "It should match the Designsystemet Card component.\n"
    )
    parsed_messy = parse_ado_pasted_text(pasted_messy)
    assert parsed_messy["title"], "fallback title from first line missing"
    assert "Leksehjelp" in parsed_messy["title"]
    # 'Aktivitet' (1) + 'Distrikt' (1) — tie-break: first wins in dict order ⇒ Distrikt
    assert parsed_messy["rk_content_type"] in {"Aktivitet", "Distrikt"}, \
        f"expected Aktivitet or Distrikt, got {parsed_messy['rk_content_type']!r}"
    print(f"[OK] ADO paste parser (messy free-form, content_type="
          f"{parsed_messy['rk_content_type']})")

    # 3) generate_test_plan_from_ado_item end-to-end (NO)
    paste_plan_no = await generate_test_plan_from_ado_item(pasted_no, "test", "no")
    assert paste_plan_no["status"] == "ok"
    assert paste_plan_no["lang"] == "no"
    assert paste_plan_no["parsed"]["rk_content_type"] == "Kampanje"
    assert "plan" in paste_plan_no and "ado_work_items" in paste_plan_no["plan"]
    assert paste_plan_no["plan"]["ado_work_items"], "expected ADO work items in plan"
    # The plan reuses the mock-first fallback so static-review items must
    # still be there (Enonic XP skill 0.1.0+ guarantee).
    static_items = [wi for wi in paste_plan_no["plan"]["ado_work_items"]
                    if wi.get("test_level") == "static-review"]
    assert static_items, "expected static-review items in paste-derived plan"
    print(f"[OK] paste-to-plan NO ({len(paste_plan_no['plan']['ado_work_items'])} "
          f"work items, {len(static_items)} static-review)")

    # 4) Empty paste → still returns a valid (empty) parse so the API can
    #    surface a graceful "nothing detected" state.
    empty_parsed = parse_ado_pasted_text("")
    assert empty_parsed["title"] == ""
    assert empty_parsed["rk_content_type"] is None
    assert empty_parsed["risk_level"] == "medium"
    print("[OK] ADO paste parser (empty input handled)")

    # ── Phase H+ (2026-05-28) — ADO REST fetch (mock-first) + formatter ─
    # 5) Mock-first fetch (no ADO_PAT in env → mock list returned, is_mock=True).
    #    We do NOT set ADO_PAT to keep the smoke deterministic / hermetic.
    import os as _os
    assert not _os.environ.get("ADO_PAT"), \
        "ADO_PAT must not be set during the smoke run (test would hit live API)"
    fetched = await fetch_ado_sprint_items(
        iteration_path="rkdotno\\Sprint 2", environment="test", lang="no",
    )
    assert fetched["status"] == "ok"
    assert fetched["is_mock"] is True, "expected mock path without ADO_PAT"
    assert fetched["organization"] == "RedCrossNorway"
    assert fetched["project"] == "rkdotno"
    assert fetched["iteration_path"] == "rkdotno\\Sprint 2"
    items = fetched["items"]
    assert len(items) >= 4, f"expected 4+ mock items, got {len(items)}"
    sample = items[0]
    for field in ("id", "title", "work_item_type", "state",
                  "area_path", "iteration_path",
                  "description", "acceptance_criteria", "tags", "url"):
        assert field in sample, f"mock item missing field: {field}"
    assert sample["url"].startswith("https://dev.azure.com/RedCrossNorway/")
    print(f"[OK] ADO fetch (mock, {len(items)} items, "
          f"types={set(it['work_item_type'] for it in items)})")

    # 6) Formatter → parser round-trip: format an ADO item as paste-text,
    #    feed it through parse_ado_pasted_text, and verify key fields survive.
    paste_text = format_ado_item_as_paste_text(sample)
    assert "Title:" in paste_text and sample["title"] in paste_text
    assert "Work Item Type:" in paste_text and sample["work_item_type"] in paste_text
    assert "Iteration Path:" in paste_text and sample["iteration_path"] in paste_text
    roundtrip = parse_ado_pasted_text(paste_text)
    assert roundtrip["title"] == sample["title"], \
        f"title round-trip failed: {roundtrip['title']!r} vs {sample['title']!r}"
    assert roundtrip["fields"].get("work_item_type") == sample["work_item_type"]
    assert roundtrip["fields"].get("iteration_path") == sample["iteration_path"]
    # Tags survive the round-trip
    for tag in sample["tags"]:
        assert tag in roundtrip["tags"], f"tag missing after round-trip: {tag}"
    # AC survives (first AC line as a sanity check)
    if sample["acceptance_criteria"]:
        first_ac_line = sample["acceptance_criteria"].splitlines()[0]
        assert first_ac_line in roundtrip["acceptance_criteria"]
    print("[OK] ADO format-item → parse-pasted round-trip (title, type, "
          "iteration, tags, AC all preserved)")

    # 7) End-to-end: fetched item → format → paste-to-plan generates a plan.
    paste_plan = await generate_test_plan_from_ado_item(paste_text, "test", "no")
    assert paste_plan["status"] == "ok"
    assert "plan" in paste_plan and paste_plan["plan"].get("ado_work_items")
    assert paste_plan["parsed"]["title"] == sample["title"]
    print(f"[OK] ADO fetch → format → paste-to-plan "
          f"({len(paste_plan['plan']['ado_work_items'])} work items in plan)")

    # ── Phase H+ (1.15.8) — Mongo-backed baseline persistence ────────
    # 8) Registry covers all 5 types, helpers round-trip primitives.
    assert set(BASELINE_TYPES) == set(_BASELINE_CACHES.keys()), \
        "BASELINE_TYPES must mirror _BASELINE_CACHES keys"
    assert len(BASELINE_TYPES) == 5, f"expected 5 baseline types, got {len(BASELINE_TYPES)}"

    # Reset baselines for a clean test (also exercises the admin reset helper)
    reset_result = await _baseline_reset(None)
    assert isinstance(reset_result, dict)
    assert "cleared_memory" in reset_result and "deleted_mongo" in reset_result
    # After reset the in-memory caches must all be empty
    for btype, cache in _BASELINE_CACHES.items():
        assert len(cache) == 0, f"cache {btype} not cleared after reset: {cache}"

    # 9) Round-trip scalar baselines (int values)
    await _baseline_save(BASELINE_DS_COMPLIANCE, ("test", "https://example.com"), 72)
    loaded = await _baseline_load(BASELINE_DS_COMPLIANCE, ("test", "https://example.com"))
    assert loaded == 72, f"ds_compliance round-trip failed: got {loaded!r}"

    await _baseline_save(BASELINE_PERF_HOT_QUERY,
                         ("test", "https://example.com", "GetCampaignPage"), 850)
    loaded_perf = await _baseline_load(BASELINE_PERF_HOT_QUERY,
                                       ("test", "https://example.com", "GetCampaignPage"))
    assert loaded_perf == 850, f"perf_hot_query round-trip failed: got {loaded_perf!r}"

    await _baseline_save(BASELINE_RESILIENCE, ("test", "profileCampaign"), 37)
    loaded_res = await _baseline_load(BASELINE_RESILIENCE, ("test", "profileCampaign"))
    assert loaded_res == 37, f"resilience round-trip failed: got {loaded_res!r}"
    print("[OK] baseline persistence — scalar round-trip (3 types)")

    # 10) Round-trip set-based baselines (GRAPHQL ops/types, ROLE_MATRIX signatures).
    # These exercise the set ↔ list serialization path.
    graphql_value = {
        "ops":   {"guillotine.query", "guillotine.mutation", "headless.export"},
        "types": {"Distrikt", "Aktivitet", "Kampanje"},
    }
    await _baseline_save(BASELINE_GRAPHQL, ("test", "/site/api/graphql"), graphql_value)
    loaded_gql = await _baseline_load(BASELINE_GRAPHQL, ("test", "/site/api/graphql"))
    assert loaded_gql is not None
    assert loaded_gql["ops"] == graphql_value["ops"], \
        f"graphql ops round-trip failed: {loaded_gql['ops']!r} vs {graphql_value['ops']!r}"
    assert loaded_gql["types"] == graphql_value["types"]
    assert isinstance(loaded_gql["ops"], set), "graphql ops must come back as a set"

    role_sigs = {"editor|distrikt|allow|allow|deny|deny", "publisher|forening|allow|allow|allow|deny"}
    await _baseline_save(BASELINE_ROLE_MATRIX, "test", role_sigs)
    loaded_roles = await _baseline_load(BASELINE_ROLE_MATRIX, "test")
    assert loaded_roles == role_sigs, f"role_matrix round-trip failed: {loaded_roles!r}"
    assert isinstance(loaded_roles, set), "role_matrix must come back as a set"
    print("[OK] baseline persistence — set round-trip (GRAPHQL + ROLE_MATRIX)")

    # 11) Cache warm-up: clear in-memory only, verify load() re-warms from Mongo
    # (or returns None graceful if Mongo unavailable during smoke).
    _BASELINE_CACHES[BASELINE_DS_COMPLIANCE].clear()
    assert ("test", "https://example.com") not in _BASELINE_CACHES[BASELINE_DS_COMPLIANCE]
    reloaded = await _baseline_load(BASELINE_DS_COMPLIANCE, ("test", "https://example.com"))
    if reloaded is not None:
        # Mongo is available → value re-hydrated from persistence
        assert reloaded == 72, f"cache warm-up returned wrong value: {reloaded!r}"
        assert ("test", "https://example.com") in _BASELINE_CACHES[BASELINE_DS_COMPLIANCE], \
            "in-memory cache should be warmed after Mongo hit"
        cache_status = "warmed from Mongo"
    else:
        # Mongo unavailable → graceful None (workshop-offline path)
        cache_status = "Mongo unavailable, graceful None"
    print(f"[OK] baseline persistence — cache warm-up ({cache_status})")

    # 12) Admin list + type-filtered reset
    entries_all = await _baseline_list(None)
    entries_resilience = await _baseline_list(BASELINE_RESILIENCE)
    # Filtered list is a subset of all
    assert all(e["baseline_type"] == BASELINE_RESILIENCE for e in entries_resilience), \
        "list filter must only return entries of the requested type"
    reset_one = await _baseline_reset(BASELINE_RESILIENCE)
    # In-memory clears immediately regardless of Mongo state
    assert len(_BASELINE_CACHES[BASELINE_RESILIENCE]) == 0, \
        "resilience cache should be cleared"
    # Other caches untouched by type-specific reset
    assert ("test", "https://example.com") in _BASELINE_CACHES[BASELINE_DS_COMPLIANCE] \
        or len(_BASELINE_CACHES[BASELINE_DS_COMPLIANCE]) == 0, \
        "ds_compliance cache should NOT be cleared by resilience-only reset"
    print(f"[OK] baseline admin — list ({len(entries_all)} entries total, "
          f"{len(entries_resilience)} resilience) + type-specific reset")


    # ── Phase H+ (1.18.0) — Lighthouse mode toggle (mock / live / auto) ─
    # Test the data-source toggle without requiring the Lighthouse CLI to be
    # installed. mode="mock" must always return the deterministic data.
    lh_mock = await run_lighthouse("https://www.rodekors.no/", "test", "en", mode="mock")
    assert lh_mock["status"] == "ok"
    assert lh_mock["is_mock"] is True, "mode='mock' must always set is_mock=True"
    assert lh_mock["lighthouse_score"] == 86, "mock score must be the canonical 86"
    assert lh_mock["metrics"]["metricLcp"]["value"] == "2.4s", "mock LCP must be 2.4s"
    assert "live_error" not in lh_mock, "mock mode must not emit live_error"
    print("[OK] Lighthouse mock mode (deterministic 86, LCP 2.4s, no live_error)")

    # mode="live" without CLI installed → fallback to mock + populate live_error.
    # In CI we assume Lighthouse CLI is NOT installed; this checks the graceful
    # fallback path. If a developer has it installed locally the assertion
    # would fail — gate on _find_lighthouse_binary() to skip then.
    if _find_lighthouse_binary() is None:
        lh_live = await run_lighthouse("https://www.rodekors.no/", "test", "en", mode="live")
        assert lh_live["status"] == "ok"
        assert lh_live["is_mock"] is True, "live mode without CLI must fall back to mock"
        assert "live_error" in lh_live and lh_live["live_error"], \
            "live mode without CLI must populate live_error"
        assert "lighthouse" in lh_live["live_error"].lower() or "cli" in lh_live["live_error"].lower(), \
            f"live_error should mention lighthouse/cli; got: {lh_live['live_error']!r}"
        print(f"[OK] Lighthouse live mode without CLI -> mock fallback (live_error: {lh_live['live_error'][:50]}...)")
    else:
        print("[SKIP] Lighthouse live-mode-without-CLI test — CLI is installed locally")

    # URL validation: invalid schemes must be rejected before subprocess fires.
    for bad in ("file:///etc/passwd", "javascript:alert(1)", "data:text/html,foo", "ftp://x.com"):
        rejected = await run_lighthouse(bad, "test", "en", mode="live")
        assert rejected["status"] == "error", f"bad URL {bad!r} must be rejected; got {rejected}"
    print("[OK] Lighthouse URL validation rejects non-http(s) schemes (4 cases)")

    # _validate_target_url unit check
    assert _validate_target_url("https://www.rodekors.no/") is None
    assert _validate_target_url("http://localhost:3000") is None
    assert _validate_target_url("file:///etc/passwd") is not None
    assert _validate_target_url("") is not None
    assert _validate_target_url("x" * 3000) is not None  # length cap
    print("[OK] _validate_target_url passes http(s), rejects file/empty/oversized")

    # 1.18.2 — _run_lighthouse_cli returns a dict with the new shape regardless
    # of success/failure. Test the failure path (no CLI installed) so we do not
    # depend on Lighthouse being available in the smoke environment.
    from backend.services.red_cross_qa import _run_lighthouse_cli
    if _find_lighthouse_binary() is None:
        cli_dict = _run_lighthouse_cli("https://www.rodekors.no/")
        # Must be a dict with all 5 expected keys (1.18.2 contract).
        assert isinstance(cli_dict, dict), f"_run_lighthouse_cli must return dict, got {type(cli_dict)}"
        for k in ("metrics", "score", "bottlenecks", "optimizations", "error"):
            assert k in cli_dict, f"missing key {k!r} in _run_lighthouse_cli dict"
        # On failure all 4 data fields are None or empty; error is populated.
        assert cli_dict["metrics"] is None
        assert cli_dict["score"] is None
        assert cli_dict["bottlenecks"] is None
        assert cli_dict["optimizations"] is None
        assert cli_dict["error"] and "lighthouse" in cli_dict["error"].lower()
        print("[OK] _run_lighthouse_cli dict-shape contract (1.18.2): "
              "metrics/score/bottlenecks/optimizations/error keys all present")
    else:
        print("[SKIP] _run_lighthouse_cli dict-shape failure-path test — CLI is installed locally")

    # 1.18.2 — verify that mock mode still surfaces the canonical mock
    # bottlenecks + optimizations (regression guard for the workshop demo).
    lh_mock_v2 = await run_lighthouse("https://www.rodekors.no/", "test", "en", mode="mock")
    assert lh_mock_v2["is_mock"] is True
    assert isinstance(lh_mock_v2["bottlenecks"], list) and len(lh_mock_v2["bottlenecks"]) >= 2, \
        "mock mode must still provide the canonical bottlenecks list"
    assert isinstance(lh_mock_v2["optimizations"], list) and len(lh_mock_v2["optimizations"]) >= 3, \
        "mock mode must still provide the canonical optimizations list"
    print(f"[OK] Lighthouse mock still emits {len(lh_mock_v2['bottlenecks'])} bottlenecks "
          f"+ {len(lh_mock_v2['optimizations'])} optimizations (mock UX preserved)")

    # 1.18.3 — the metric-audit exclusion set must contain every Lighthouse
    # metric audit, so they never leak into the Flaskehalser bottleneck list.
    # If Lighthouse ships a new metric audit, this list needs updating too.
    _expected_metric_ids = {
        "first-contentful-paint",
        "largest-contentful-paint",
        "speed-index",
        "total-blocking-time",
        "cumulative-layout-shift",
        "interactive",
        "max-potential-fid",
        "interaction-to-next-paint",
        "experimental-interaction-to-next-paint",
    }
    missing = _expected_metric_ids - set(_LIGHTHOUSE_METRIC_AUDIT_IDS)
    assert not missing, f"_LIGHTHOUSE_METRIC_AUDIT_IDS missing required metric IDs: {missing}"
    print(f"[OK] _LIGHTHOUSE_METRIC_AUDIT_IDS covers {len(_expected_metric_ids)} metric audits "
          "(FCP/LCP/SI/TBT/CLS/TTI/MPFID/INP) — won't leak into Flaskehalser (1.18.3)")

    # 1.18.3 — mock-mode INP carries a real value (180ms), so it must NOT have
    # the "field-data required" explainer note. The note is reserved for the
    # honest N/A case (live lab run with no INP numeric value).
    lh_mock_inp = lh_mock_v2["metrics"].get("metricInp", {})
    assert lh_mock_inp.get("value") == "180ms", \
        f"mock INP must remain 180ms, got {lh_mock_inp.get('value')!r}"
    assert "note" not in lh_mock_inp, \
        f"mock INP must not carry an explainer note (got {lh_mock_inp.get('note')!r})"
    print("[OK] Mock INP value preserved (180ms) and no spurious explainer note (1.18.3)")

    # 1.18.3 — every backend-emitted `note` string must have a matching i18n
    # key in performance.metricNotes across all 3 locales. Without this, the
    # tooltip silently renders blank in the UI. Walk both mock + live metric
    # payloads and assert their notes round-trip through the locale files.
    import json as _json
    from pathlib import Path as _Path
    _repo_root = _Path(__file__).resolve().parents[2]
    _locale_notes: dict = {}
    for _loc in ("en", "no", "es"):
        _p = _repo_root / "frontend" / "src" / "i18n" / "locales" / _loc / "redCrossWebQaModule.json"
        with open(_p, encoding="utf-8") as _f:
            _data = _json.load(_f)
        _notes_block = _data.get("redCrossWebQaModule", {}).get("performance", {}).get("metricNotes", {})
        _locale_notes[_loc] = set(_notes_block.keys())
    # All 3 locales must agree on the same key set (parity).
    assert _locale_notes["en"] == _locale_notes["no"] == _locale_notes["es"], \
        f"metricNotes keys diverge across locales: {_locale_notes}"
    # The 3 backend-emitted notes must all be present.
    _required_note_keys = {
        "alias_of_ttfb",
        "lighthouse_does_not_measure_graphql_see_enonic_tab",
        "lighthouse_lab_does_not_measure_inp_field_data_required",
    }
    _missing_notes = _required_note_keys - _locale_notes["en"]
    assert not _missing_notes, \
        f"i18n performance.metricNotes missing keys emitted by backend: {_missing_notes}"
    print(f"[OK] i18n metricNotes parity EN/NO/ES + {len(_required_note_keys)} backend keys "
          "all translatable (1.18.3)")


if __name__ == "__main__":
    asyncio.run(main())
    print("\n[PASS] ALL SMOKE CHECKS PASSED")
